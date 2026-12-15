'use client';

import { useRef, useState, useTransition, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, BadgeCheck, ChevronDown, FilePlus2, Loader2, LocateFixed, MessageCircle, MoveRight, Search, Users, X } from 'lucide-react';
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
  { title: 'Add project', text: 'Details, photos & pricing', Icon: FilePlus2 },
  { title: 'Get verified', text: 'Quick review by our team', Icon: BadgeCheck },
  { title: 'Receive leads', text: 'Direct buyers, no brokerage', Icon: Users },
] as const;

/** Shared easing so every motion in the dock feels like one system. */
const EASE = 'ease-[cubic-bezier(0.16,1,0.3,1)]';
const FOCUS = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/40';
const SCROLL_ROW = 'flex gap-2 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';
/** React 18 drops boolean `inert`, so set it as an empty-string attribute. */
const inertProps = (on: boolean) => (on ? ({ inert: '' } as object) : {});

/* ───────────────────────────── Pieces ───────────────────────────── */

function Select({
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
    <div className={`relative min-w-0 ${className}`}>
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`h-full w-full cursor-pointer appearance-none truncate bg-transparent py-2 pl-3.5 pr-8 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS} ${value ? 'text-neutral-900' : 'text-neutral-600'
          }`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
    </div>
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

/** Tab text with an underline exactly as wide as the text. */
function TabLabel({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <span className="relative">
      {children}
      <span
        aria-hidden
        className={`absolute inset-x-0 -bottom-1 h-[2px] rounded-full bg-white transition-transform duration-300 motion-reduce:transition-none ${EASE} ${active ? 'scale-x-100' : 'scale-x-0'}`}
      />
    </span>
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

  const pickCategory = (v: string) => setCategory(isCategorySlug(v) ? v : '');
  const pickBudget = (v: string) => setBudget(BUDGET_BANDS.some((b) => b.slug === v) ? (v as BudgetBandSlug) : '');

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

  // One horizontal bar from lg; stacked on smaller screens. The suggestion list anchors under it.
  const form = (
    <form
      ref={ac.containerRef}
      onSubmit={handleSubmit}
      role="search"
      className="flex flex-wrap items-stretch rounded-2xl border border-neutral-300 bg-white transition focus-within:border-brand-600 focus-within:ring-4 focus-within:ring-brand-600/10 lg:flex-nowrap"
    >
      <div className="flex min-w-0 flex-1 basis-full items-center gap-2.5 pl-4 pr-1.5 lg:basis-0">
        <Search className="h-5 w-5 shrink-0 text-neutral-400" />
        <input
          ref={inputRef}
          type="search"
          name="q"
          aria-label="Search properties"
          maxLength={100}
          placeholder="Locality, project or builder"
          value={q}
          {...ac.inputProps}
          className="h-12 w-full min-w-0 truncate bg-transparent text-base text-neutral-900 placeholder:text-neutral-400 focus:outline-none lg:text-sm [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />
        {q && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQ('');
              ac.close();
              inputRef.current?.focus();
            }}
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 ${FOCUS}`}
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {onNearMe && (
          <button
            type="button"
            aria-label="Near me"
            onClick={onNearMe}
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[13px] font-semibold text-brand-600 transition hover:bg-brand-50 ${FOCUS}`}
          >
            <LocateFixed className="h-4 w-4" />
            <span className="hidden sm:inline">Near me</span>
          </button>
        )}
      </div>

      <div className="grid basis-full grid-cols-3 divide-x divide-neutral-200 border-t border-neutral-200 lg:flex lg:basis-auto lg:border-l lg:border-t-0">
        <Select label="Property type" placeholder="All types" value={category} onChange={pickCategory} options={CATEGORY_OPTIONS} className="lg:w-40" />
        <Select label="BHK" placeholder="BHK" value={bhkEnabled ? bhkKey : ''} onChange={setBhkKey} options={BHK_GROUPS} disabled={!bhkEnabled} className="lg:w-28" />
        <Select label="Budget" placeholder="Budget" value={budget} onChange={pickBudget} options={BUDGET_OPTIONS} className="lg:w-36" />
      </div>

      <div className="flex basis-full p-1.5 lg:basis-auto">
        <button
          type="submit"
          disabled={pending}
          aria-label={pending ? 'Searching' : 'Search'}
          className={`flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-brand-500 to-brand-700 px-6 text-sm font-semibold text-white transition hover:bg-brand-600 active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 ${FOCUS}`}
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span>{pending ? 'Searching…' : 'Search'}</span>
        </button>
      </div>

      <SuggestionList ac={ac} query={q} portal />
    </form>
  );

  if (variant === 'compact') return <div className="w-full">{form}</div>;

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
    `relative z-10 flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-300 sm:gap-2 sm:px-6 sm:text-sm ${FOCUS} ${active ? 'text-white' : 'text-neutral-600 hover:text-neutral-900'
    }`;
  // const tabClass = (active: boolean) =>
  //   `relative z-10 flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-xs font-semibold transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:gap-2 sm:px-6 sm:text-sm sm:tracking-wide ${active ? 'text-white' : 'text-white/65 hover:text-white'
  //   }`;

  // From md both panels share one grid cell, so the card keeps its height. On mobile the hidden one collapses.
  // const panelClass = (active: boolean) =>
  //   `col-start-1 row-start-1 min-w-0 transition-opacity duration-200 motion-reduce:transition-none ${active ? 'opacity-100' : 'pointer-events-none opacity-0 max-md:hidden'
  //   }`;
  const panelClass = (active: boolean) =>
    `col-start-1 row-start-1 min-w-0 transition-[opacity,visibility] duration-200 motion-reduce:transition-none ${active ? 'visible opacity-100' : 'invisible opacity-0'
    }`;

  const secondaryClass = `flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl lg:h-9 border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-800 transition hover:border-neutral-400 ${FOCUS}`;
  const enquireContent = (
    <>
      <MessageCircle className="h-4 w-4 text-brand-600" />
      <span>Enquire Now</span>
    </>
  );

  return (
    <div className="mx-auto w-full max-w-5xl text-left">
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
          className="relative z-20 mx-auto -mb-5 grid w-fit max-w-full grid-cols-2 rounded-lg border border-neutral-200 bg-white/20 backdrop-blur-md p-1 shadow-md"
        >
          <span
            aria-hidden
            className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-gradient-to-b from-stone-700 to-stone-950 transition-transform duration-300 motion-reduce:transition-none ${EASE} ${activeTab === 'post' ? 'translate-x-full' : 'translate-x-0'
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
            BUY PROPERTY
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
            <span>POST PROPERTY</span>
            <FreeBadge />
          </button>
        </div>

        // <div
        //   role="tablist"
        //   aria-label="Search mode"
        //   onKeyDown={onTabKeyDown}
        //   className="relative z-20 mx-auto -mb-5 grid w-fit max-w-full grid-cols-2 rounded-xl border border-white/15 bg-neutral-900/70 p-1 shadow-lg backdrop-blur-md"
        // >
        //   <button
        //     type="button"
        //     role="tab"
        //     id="search-tab-buy"
        //     aria-selected={activeTab === 'buy'}
        //     aria-controls="search-panel-buy"
        //     tabIndex={activeTab === 'buy' ? 0 : -1}
        //     onClick={() => changeTab('buy')}
        //     className={tabClass(activeTab === 'buy')}
        //   >
        //     <Search className="hidden h-4 w-4 sm:block" />
        //     <TabLabel active={activeTab === 'buy'}>BUY PROPERTY</TabLabel>
        //   </button>
        //   <button
        //     type="button"
        //     role="tab"
        //     id="search-tab-post"
        //     aria-selected={activeTab === 'post'}
        //     aria-controls="search-panel-post"
        //     tabIndex={activeTab === 'post' ? 0 : -1}
        //     onClick={() => changeTab('post')}
        //     className={tabClass(activeTab === 'post')}
        //   >
        //     <span><TabLabel active={activeTab === 'post'}>POST PROPERTY</TabLabel></span>
        //     <FreeBadge />
        //   </button>
        // </div>

      )}

      <div
        className={`rounded-3xl border border-neutral-200 bg-white px-3 pb-3 shadow-lg sm:px-4 sm:pb-4 ${showTabs ? 'pt-8' : 'pt-3 sm:pt-4'}`}
      >
        <div className="grid grid-cols-1">
          <div
            role={showTabs ? 'tabpanel' : undefined}
            id="search-panel-buy"
            aria-labelledby={showTabs ? 'search-tab-buy' : undefined}
            // inert={activeTab !== 'buy'}
            {...inertProps(activeTab !== 'buy')}
            className={`${panelClass(activeTab === 'buy')} flex flex-col justify-center gap-2.5`}
          >
            {form}
            {children && <div>{children}</div>}
          </div>

          {postHref && (
            <div
              role="tabpanel"
              id="search-panel-post"
              aria-labelledby="search-tab-post"
              // inert={activeTab !== 'post'}
              {...inertProps(activeTab !== 'post')}
              className={`${panelClass(activeTab === 'post')} grid grid-cols-1 content-center gap-4 lg:grid-cols-12 lg:items-center lg:gap-5`}
            >
              {/* Info */}
              <div className="min-w-0 space-y-2 lg:col-span-9">
                <h2 className="text-base font-sans font-bold leading-snug text-neutral-900">
                  List your project with <span className="text-brand-600">Zero Brokerage</span>
                </h2>

                {/* Process flow: swipeable row on small screens, equal columns from lg */}
                <ol className={`${SCROLL_ROW} items-stretch pb-1`}>
                  {POST_STEPS.map(({ title, text, Icon }, i) => (
                    <li key={title} className="flex shrink-0 items-center gap-2 lg:min-w-0 lg:flex-1">
                      <div className="flex min-w-[190px] items-center gap-2.5 self-stretch rounded-xl border border-neutral-200 bg-white px-3 py-2.5 shadow-sm lg:min-w-0 lg:flex-1">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold leading-tight text-neutral-900">{title}</p>
                          <p className="mt-0.5 text-[11px] leading-snug text-neutral-500">{text}</p>
                        </div>
                      </div>
                      {i < POST_STEPS.length - 1 && <MoveRight aria-hidden className="h-4 w-4 shrink-0 text-brand-600" />}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 lg:col-span-3">
                <p className="hidden text-[10px] font-semibold uppercase tracking-wider text-neutral-500 lg:block">Ready to list?</p>
                <Link
                  href={postHref}
                  aria-disabled={postPending}
                  onClick={(e) => {
                    // let new-tab / modified clicks behave normally
                    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    startPostTransition(() => router.push(postHref));
                  }}
                  // className={`group flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg lg:h-9 bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700 aria-disabled:pointer-events-none aria-disabled:opacity-80 ${FOCUS}`}
                  className={`flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-brand-500 to-brand-700 px-6 text-sm font-semibold text-white transition hover:bg-brand-600 active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 ${FOCUS}`}
                >
                  {postPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {/* <span>Loading…</span> */}
                    </>
                  ) : (
                    <>
                      <span>Start Free Listing</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </Link>
                {/* {onEnquire ? (
                  <button type="button" onClick={onEnquire} className={secondaryClass}>
                    {enquireContent}
                  </button>
                ) : enquireHref ? (
                  <Link href={enquireHref} className={secondaryClass}>
                    {enquireContent}
                  </Link>
                ) : null} */}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}