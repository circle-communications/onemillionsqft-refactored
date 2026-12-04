'use client';

import { useRef, useState, useTransition, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowRight, MoveRight, BadgeCheck, ChevronDown, FilePlus2, HardHat, Loader2, MessageCircle, Search, Users, X } from 'lucide-react';
import { SuggestionList, useAutocomplete } from '@/components/search/Autocomplete';
import {
  BUDGET_BANDS,
  CATEGORIES,
  CATEGORY_BY_SLUG,
  isCategorySlug,
  type BudgetBandSlug,
  type CategorySlug,
} from '@/lib/constants/property';
import { parseSearchParams, searchHref } from '@/lib/search/filters';
import { textSearchHref } from '@/lib/search/links';

type Tab = 'buy' | 'post';

interface SearchBarProps {
  variant?: 'hero' | 'compact';
  /** Hero only: the post-property page (builders only). Omit it and the Post tab is hidden. */
  postHref?: string;
  /** Post tab "Enquire Now": a link target... */
  enquireHref?: string;
  /** ...or a callback (e.g. open an enquiry modal). The button is hidden if neither is passed. */
  onEnquire?: () => void;
  /** Shows the "Near Me" button in the search field. Wire it to whatever location filter you add. */
  onNearMe?: () => void;
  /** Hero only: rendered under the search bar on the Buy tab (popular searches). */
  children?: ReactNode;
}

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c.slug, label: c.label }));
const BUDGET_OPTIONS = BUDGET_BANDS.map((b) => ({ value: b.slug, label: b.label }));

/** BHK groups map onto `bhk` filter values (1–4 exact, 5 = "5 or more"). */
const BHK_GROUPS = [
  { value: '1', label: '1 BHK', bhk: [1] },
  { value: '2', label: '2 BHK', bhk: [2] },
  { value: '3', label: '3 BHK', bhk: [3] },
  { value: '4+', label: '4+ BHK', bhk: [4, 5] },
] as const;

const POST_STEPS = [
  { label: 'Add Project Details', tone: 'brand' },
  { label: 'Free RERA Check', tone: 'brand' },
  { label: 'Get Direct Buyers', tone: 'success' },
] as const;

/** Shared easing so every motion in the dock feels like one system. */
const EASE = 'ease-[cubic-bezier(0.16,1,0.3,1)]';

/** One cell of the search bar. Labels show on desktop only; mobile cells are single-line. */
const CELL = 'relative flex min-h-11 min-w-0 flex-col justify-center px-3.5 py-3.5 transition-colors duration-150 lg:min-h-14 lg:px-4';
const CELL_LIVE = 'cursor-pointer hover:bg-neutral-50 focus-within:bg-neutral-50';
const CELL_LABEL = 'hidden text-[10px] font-semibold uppercase tracking-wider text-neutral-500 lg:block';
const MINI_LABEL = 'text-[10px] font-semibold uppercase tracking-wider text-neutral-500';

/* ───────────────────────────── Pieces ───────────────────────────── */

function SelectCell({
  label,
  placeholder,
  value,
  onChange,
  options,
  disabled = false,
  className = '',
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  disabled?: boolean;
  className?: string;
}) {
  return (
    <label className={`${CELL} ${disabled ? 'cursor-not-allowed opacity-50' : CELL_LIVE} ${className}`}>
      <span className={CELL_LABEL}>{label}</span>
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full cursor-pointer appearance-none truncate bg-transparent pr-6 text-sm font-medium focus:outline-none disabled:cursor-not-allowed ${value ? 'text-neutral-900' : 'text-neutral-500'
          }`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="text-neutral-800">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
    </label>
  );
}

function FreeBadge() {
  return (
    <span className="relative inline-block overflow-hidden rounded-md bg-green-200 px-1.5 text-[10px] font-bold uppercase tracking-wide text-green-700">
      Free
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent motion-reduce:hidden"
        style={{ animation: 'badge-shine 2.5s ease-in-out infinite' }}
      />
    </span>
  );
}

/** One bordered list: stacked rows on mobile, three columns from sm. Rows stagger in when the Post tab opens. */
function PostSteps({ active }: { active: boolean }) {
  return (
    <ol
      aria-label="How listing works"
      className="grid divide-y divide-neutral-200 overflow-hidden rounded-lg border border-neutral-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      {POST_STEPS.map((step, i) => (
        <li
          key={step.label}
          style={{ transitionDelay: active ? `${120 + i * 90}ms` : '0ms' }}
          className={`flex items-center gap-2.5 px-3 py-2.5 transition duration-500 motion-reduce:transition-none ${EASE} ${active ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0'
            }`}
        >
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${step.tone === 'success' ? 'bg-emerald-500' : 'bg-brand-600'
              }`}
          >
            {i + 1}
          </span>
          <span className="text-[13px] font-semibold leading-tight text-neutral-800">{step.label}</span>
        </li>
      ))}
    </ol>
  );
}

/* ───────────────────────────── SearchBar ───────────────────────────── */

export function SearchBar({ variant = 'hero', postHref, enquireHref, onEnquire, onNearMe, children }: SearchBarProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [postPending, startPostTransition] = useTransition();
  const [tab, setTab] = useState<Tab>('buy');

  // Buy
  const [q, setQ] = useState('');
  const [category, setCategory] = useState<CategorySlug | ''>('');
  const [bhkKey, setBhkKey] = useState('');
  const [budget, setBudget] = useState<BudgetBandSlug | ''>('');
  const inputRef = useRef<HTMLInputElement>(null);

  const band = BUDGET_BANDS.find((b) => b.slug === budget);
  const bhkEnabled = !category || CATEGORY_BY_SLUG[category].hasBedrooms;
  const bhk = bhkEnabled ? (BHK_GROUPS.find((g) => g.value === bhkKey)?.bhk ?? []) : [];

  /** Navigate inside a transition so the Search button can show a pending state until the page commits. */
  const go = (href: string) => startTransition(() => router.push(href));

  /** Selected type / BHK / budget ride along with a picked suggestion; the suggestion's own filters win. */
  const withSelections = (href: string) => {
    if (!href.startsWith('/properties')) return href; // project / builder detail pages
    const [, qs = ''] = href.split('?');
    const f = parseSearchParams(new URLSearchParams(qs));
    if (!f.category.length && category) f.category = [category];
    if (!f.bhk.length && bhk.length) f.bhk = [...bhk];
    if (f.minPrice === null && f.maxPrice === null && band) {
      f.minPrice = band.min;
      f.maxPrice = band.max;
    }
    return searchHref(f);
  };

  const ac = useAutocomplete<HTMLFormElement>({
    value: q,
    setValue: setQ,
    onPick: (s) => go(withSelections(s.href)),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    ac.close();
    go(
      textSearchHref(q.replace(/\s+/g, ' ').trim(), {
        category: category ? [category] : [],
        bhk: [...bhk],
        minPrice: band ? band.min : null,
        maxPrice: band ? band.max : null,
      }),
    );
  };

  const changeTab = (next: Tab) => {
    ac.close();
    setTab(next);
  };

  // The form wraps only the bar, so the suggestion list anchors right under it.
  // Mobile: type / search / (BHK | Budget) / button, hairline-divided. lg: one horizontal bar.
  const bar = (
    <form
      ref={ac.containerRef}
      onSubmit={handleSubmit}
      role="search"
      className="grid grid-cols-2 overflow-hidden rounded-xl md:rounded-full border border-neutral-200 bg-slate-50 transition-colors duration-200 focus-within:border-brand-600 focus-within:ring-1 focus-within:ring-brand-600 lg:flex lg:items-stretch"
    >
      <SelectCell
        // label="Property type"
        label=""
        placeholder="All types"
        value={category}
        onChange={(v) => setCategory(isCategorySlug(v) ? v : '')}
        options={CATEGORY_OPTIONS}
        className="col-span-2 border-b border-neutral-200 lg:col-span-1 lg:w-52 lg:shrink-0 lg:border-b-0 lg:border-r"
      />

      <label
        className={`${CELL} ${CELL_LIVE} col-span-2 border-b border-neutral-200 lg:col-span-1 lg:min-w-0 lg:flex-1 lg:border-b-0 lg:border-r`}
      >
        {/* <span className={CELL_LABEL}>Search</span> */}
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 shrink-0 text-neutral-400" />
          <input
            ref={inputRef}
            type="search"
            name="q"
            aria-label="Search properties"
            maxLength={100}
            placeholder="Search for locality, project or builder..."
            value={q}
            {...ac.inputProps}
            className="w-full min-w-0 bg-transparent text-sm font-medium text-neutral-900 placeholder:text-neutral-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
          />
          <button
            type="button"
            aria-label="Clear search"
            tabIndex={q ? 0 : -1}
            onClick={() => {
              setQ('');
              ac.close();
              inputRef.current?.focus();
            }}
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-500 transition duration-150 hover:bg-neutral-200 hover:text-neutral-800 ${q ? 'scale-100 opacity-100' : 'pointer-events-none scale-75 opacity-0'
              }`}
          >
            <X className="h-3 w-3" />
          </button>
          {onNearMe && (
            <button
              type="button"
              onClick={onNearMe}
              className="shrink-0 rounded-md bg-brand-50 px-2 py-1 text-[11px] font-semibold text-brand-600 transition duration-150 hover:bg-brand-100 active:scale-95"
            >
              Near Me
            </button>
          )}
        </div>
      </label>

      <SelectCell
        // label="BHK"
        label=""
        placeholder="BHK"
        value={bhkEnabled ? bhkKey : ''}
        onChange={setBhkKey}
        options={BHK_GROUPS}
        disabled={!bhkEnabled}
        className="border-b border-r border-neutral-200 lg:w-36 lg:shrink-0 lg:border-b-0"
      />

      <SelectCell
        // label="Budget"
        label=""
        placeholder="Budget"
        value={budget}
        onChange={(v) => setBudget(BUDGET_BANDS.some((b) => b.slug === v) ? (v as BudgetBandSlug) : '')}
        options={BUDGET_OPTIONS}
        className="border-b border-neutral-200 lg:w-44 lg:shrink-0 lg:border-b-0 lg:border-r"
      />

      <div className="col-span-2 p-1.5 lg:col-span-1 lg:flex lg:items-stretch">
        <button
          type="submit"
          disabled={pending}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-6 text-sm font-semibold text-white transition duration-200 hover:bg-brand-700 active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 lg:h-auto lg:min-w-[7.5rem]"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span>{pending ? 'Searching…' : 'Search'}</span>
        </button>
      </div>

      <SuggestionList ac={ac} query={q} portal />
    </form>
  );

  if (variant === 'compact') return <div className="w-full">{bar}</div>;

  const showTabs = Boolean(postHref);
  const activeTab: Tab = showTabs ? tab : 'buy';

  const onTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const next: Tab = e.key === 'ArrowRight' || e.key === 'End' ? 'post' : 'buy';
    changeTab(next);
    document.getElementById(`search-tab-${next}`)?.focus();
  };

  const tabClass = (active: boolean) =>
    `relative z-10 flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/40 sm:gap-2 sm:px-6 sm:py-2.5 sm:text-sm ${active ? 'text-white' : 'text-neutral-600 hover:text-neutral-900'
    }`;

  const panelBase = `col-start-1 row-start-1 flex flex-col justify-center transition-[opacity,transform] duration-300 motion-reduce:transition-none ${EASE}`;
  const panelShown = 'translate-y-0 opacity-100';
  const panelHidden = 'pointer-events-none translate-y-2 opacity-0';

  const enquireClass =
    'flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-300 bg-white px-5 text-sm font-semibold text-neutral-800 transition duration-200 hover:bg-neutral-50 active:scale-[0.98]';
  const enquireContent = (
    <>
      <MessageCircle className="h-4 w-4 text-brand-600" />
      <span>Enquire Now</span>
    </>
  );

  return (
    <div className="mx-auto max-w-5xl">
      <style>{`
        @keyframes badge-shine {
          0%   { transform: translateX(-150%) skewX(-20deg); }
          60%, 100% { transform: translateX(300%) skewX(-20deg); }
        }
      `}</style>

      {/* Segmented toggle with a sliding indicator, straddling the card's top edge */}
      {showTabs && (
        <div
          role="tablist"
          aria-label="Search mode"
          onKeyDown={onTabKeyDown}
          className="relative z-20 mx-auto -mb-5 grid w-fit max-w-full grid-cols-2 rounded-xl border border-neutral-200 bg-white p-1 shadow-md sm:gap-1.5 sm:p-1.5"
        >
          <span
            aria-hidden
            className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-brand-600 border-2 border-brand-200 transition-transform duration-300 motion-reduce:transition-none ${EASE} ${activeTab === 'post' ? 'translate-x-full' : 'translate-x-0'
              }`}
          />
          <button
            type="button"
            role="tab"
            id="search-tab-buy"
            aria-selected={activeTab === 'buy'}
            aria-controls="search-panel-buy"
            tabIndex={activeTab === 'buy' ? 0 : -1}
            onClick={() => changeTab('buy')}
            className={tabClass(activeTab === 'buy')}
          >
            <Search className="hidden h-4 w-4 sm:block" />
            {/* <span className="sm:hidden">Buy</span>
            <span className="hidden sm:inline">Buy Property</span> */}
            Buy Property
          </button>
          <button
            type="button"
            role="tab"
            id="search-tab-post"
            aria-selected={activeTab === 'post'}
            aria-controls="search-panel-post"
            tabIndex={activeTab === 'post' ? 0 : -1}
            onClick={() => changeTab('post')}
            className={tabClass(activeTab === 'post')}
          >
            <span>Post Property</span>
            <FreeBadge />
          </button>
        </div>
      )}

      <div
        className={`rounded-3xl border border-neutral-200 bg-white px-3 pb-3 sm:px-5 sm:pb-3 shadow-lg ${showTabs ? 'pt-8 sm:pt-8' : 'pt-8 sm:pt-8'
          }`}
      >
        {/* Both panels share one grid cell, so the card never changes height and the dock never jumps mid-fade */}
        <div className="grid">
          <div
            role="tabpanel"
            id="search-panel-buy"
            aria-labelledby="search-tab-buy"
            inert={activeTab !== 'buy'}
            className={`${panelBase} ${activeTab === 'buy' ? panelShown : panelHidden}`}
          >
            {bar}
            {children && <div className="mt-3">{children}</div>}
          </div>

          {postHref && (
            <div
              role="tabpanel"
              id="search-panel-post"
              aria-labelledby="search-tab-post"
              inert={activeTab !== 'post'}
              className={`${panelBase} ${activeTab === 'post' ? panelShown : panelHidden}`}
            >
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch lg:gap-5">
                {/* Info */}
                <div className="space-y-3 lg:col-span-8">
                  {/* <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] font-semibold text-neutral-700">
                    <HardHat className="h-3.5 w-3.5 text-brand-600" />
                    Builders &amp; developers only
                  </span> */}

                  <h2 className="font-sans text-base font-bold leading-snug text-neutral-900 sm:text-md">
                    List your project with <span className="text-brand-600">Zero Brokerage</span>
                  </h2>

                  <div className="w-full overflow-x-auto overscroll-x-contain pb-2 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:overflow-visible lg:pb-0">
                    {/* Process flow: vertical with down arrows on mobile, horizontal with right arrows on desktop */}
                    <ol className="flex w-max min-w-full flex-nowrap items-center gap-2 lg:w-full lg:gap-0">
                      {/* Step 1 */}
                      <li className="flex shrink-0 items-center gap-2 lg:min-w-0 lg:flex-1">
                        <div className="flex min-w-[190px] items-center gap-2 rounded-xl border border-neutral-200 bg-white px-2.5 py-2.5 shadow-sm lg:min-w-0 lg:flex-1 lg:flex-col lg:items-start lg:gap-2 lg:px-3.5 lg:py-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                            <FilePlus2 className="h-[18px] w-[18px]" />
                          </span>
                          <div className="min-w-0">
                            <p className="whitespace-nowrap text-[13px] font-semibold leading-tight text-neutral-900">Add project</p>
                            <p className="mt-0.5 whitespace-nowrap text-[11px] leading-snug text-neutral-500">Details, photos &amp; pricing</p>
                          </div>
                        </div>
                        <MoveRight className="h-4 w-4 shrink-0 text-brand-500" />
                      </li>

                      {/* Step 2 */}
                      <li className="flex shrink-0 items-center gap-2 lg:min-w-0 lg:flex-1">
                        <div className="flex min-w-[190px] items-center gap-2 rounded-xl border border-neutral-200 bg-white px-2.5 py-2.5 shadow-sm lg:min-w-0 lg:flex-1 lg:flex-col lg:items-start lg:gap-2 lg:px-3.5 lg:py-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                            <BadgeCheck className="h-[18px] w-[18px]" />
                          </span>
                          <div className="min-w-0">
                            <p className="whitespace-nowrap text-[13px] font-semibold leading-tight text-neutral-900">Get verified</p>
                            <p className="mt-0.5 whitespace-nowrap text-[11px] leading-snug text-neutral-500">Quick review by our team</p>
                          </div>
                        </div>
                        <MoveRight className="h-4 w-4 shrink-0 text-brand-500" />
                      </li>

                      {/* Step 3 */}
                      <li className="flex shrink-0 items-center lg:min-w-0 lg:flex-1">
                        <div className="flex min-w-[190px] items-center gap-2 rounded-xl border border-neutral-200 bg-white px-2.5 py-2.5 shadow-sm lg:min-w-0 lg:flex-1 lg:flex-col lg:items-start lg:gap-2 lg:px-3.5 lg:py-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                            <Users className="h-[18px] w-[18px]" />
                          </span>
                          <div className="min-w-0">
                            <p className="whitespace-nowrap text-[13px] font-semibold leading-tight text-neutral-900">Receive leads</p>
                            <p className="mt-0.5 whitespace-nowrap text-[11px] leading-snug text-neutral-500">Direct buyers, no brokerage</p>
                          </div>
                        </div>
                      </li>
                    </ol>
                  </div>
                </div>

                {/* Actions: plain stack on mobile, boxed panel on desktop */}
                <div className="flex flex-col justify-center gap-2 lg:col-span-4 lg:rounded-xl lg:p-4">
                  <p className={`hidden lg:block ${MINI_LABEL}`}>Ready to list?</p>

                  <Link
                    href={postHref}
                    aria-disabled={postPending}
                    onClick={(e) => {
                      // let new-tab / modified clicks behave normally
                      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      startPostTransition(() => router.push(postHref));
                    }}
                    className="group flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition duration-200 hover:bg-brand-700 active:scale-[0.98] aria-disabled:pointer-events-none aria-disabled:opacity-80"
                  >
                    {postPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Opening…</span>
                      </>
                    ) : (
                      <>
                        <span>Start Free Listing</span>
                        <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
                      </>
                    )}
                  </Link>

                  {onEnquire ? (
                    <button type="button" onClick={onEnquire} className={enquireClass}>
                      {enquireContent}
                    </button>
                  ) : enquireHref ? (
                    <Link href={enquireHref} className={enquireClass}>
                      {enquireContent}
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}