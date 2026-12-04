'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, ChevronDown, IndianRupee, Search, Sparkles, type LucideIcon } from 'lucide-react';
import { SuggestionList, useAutocomplete } from '@/components/search/Autocomplete';
import {
  BUDGET_BANDS,
  CATEGORIES,
  isCategorySlug,
  type BudgetBandSlug,
  type CategorySlug,
} from '@/lib/constants/property';
import { parseSearchParams, searchHref } from '@/lib/search/filters';
import { textSearchHref } from '@/lib/search/links';

interface SearchBarProps {
  variant?: 'hero' | 'compact';
}

interface SelectFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  icon: LucideIcon;
  options: readonly { value: string; label: string }[];
  py: string;
  className?: string;
}

function SelectField({ label, placeholder, value, onChange, icon: Icon, options, py, className = '' }: SelectFieldProps) {
  return (
    <div className={`relative flex items-center ${className}`}>
      <Icon className="pointer-events-none absolute left-4 h-4 w-4 text-neutral-400" />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full cursor-pointer appearance-none truncate bg-transparent pl-11 pr-9 ${py} text-sm font-medium focus:outline-none ${
          value ? 'text-neutral-800' : 'text-neutral-500'
        }`}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="text-neutral-800">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 h-4 w-4 text-neutral-400" />
    </div>
  );
}

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c.slug, label: c.label }));
const BUDGET_OPTIONS = BUDGET_BANDS.map((b) => ({ value: b.slug, label: b.label }));

/** Hero search: [property type] | [free-text search] | [budget] | [Search]. Everything resolves to the canonical /properties?... URL. */
export function SearchBar({ variant = 'hero' }: SearchBarProps) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState<CategorySlug | ''>('');
  const [budget, setBudget] = useState<BudgetBandSlug | ''>('');

  const band = BUDGET_BANDS.find((b) => b.slug === budget);

  /** Selected type / budget ride along with search results; a suggestion's own filters win. */
  const withSelections = (href: string) => {
    if (!href.startsWith('/properties')) return href; // project / builder detail pages
    const [, qs = ''] = href.split('?');
    const f = parseSearchParams(new URLSearchParams(qs));
    if (!f.category.length && category) f.category = [category];
    if (f.minPrice === null && f.maxPrice === null && band) {
      f.minPrice = band.min;
      f.maxPrice = band.max;
    }
    return searchHref(f);
  };

  const ac = useAutocomplete<HTMLFormElement>({
    value: q,
    setValue: setQ,
    onPick: (s) => router.push(withSelections(s.href)),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    ac.close();
    router.push(
      textSearchHref(q.replace(/\s+/g, ' ').trim(), {
        category: category ? [category] : [],
        minPrice: band ? band.min : null,
        maxPrice: band ? band.max : null,
      }),
    );
  };

  const isHero = variant === 'hero';
  const py = isHero ? 'py-4' : 'py-3';

  return (
    <form
      ref={ac.containerRef}
      onSubmit={handleSubmit}
      role="search"
      className={`relative ${isHero ? 'mx-auto max-w-4xl' : 'w-full'}`}
    >
      <div className="group relative rounded-2xl p-[2px] shadow-lg shadow-neutral-900/5 transition-all duration-300 hover:shadow-xl hover:shadow-neutral-900/10 focus-within:shadow-xl focus-within:shadow-violet-500/20">
        <div
          aria-hidden="true"
          className="ai-gradient-border absolute inset-0 rounded-2xl opacity-80 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
        />
        <div
          aria-hidden="true"
          className="ai-gradient-border absolute inset-0 rounded-2xl opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-40 group-focus-within:opacity-50"
        />

        <div className="relative flex flex-col rounded-2xl bg-white md:flex-row md:items-stretch">
          {/* 1. Property type */}
          <SelectField
            label="Property type"
            placeholder="All Types"
            value={category}
            onChange={(v) => setCategory(isCategorySlug(v) ? v : '')}
            icon={Building2}
            options={CATEGORY_OPTIONS}
            py={py}
            className="order-2 border-b border-neutral-200 md:order-1 md:w-52 md:shrink-0 md:border-b-0 md:border-r"
          />

          {/* 2. Middle search input */}
          <div className="relative order-1 flex min-w-0 flex-1 items-center border-b border-neutral-200 md:order-2 md:border-b-0 md:border-r">
            <div className="pointer-events-none absolute left-3 flex items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-sm">
                <Sparkles className="h-4 w-4" />
              </div>
            </div>
            <input
              type="search"
              name="q"
              aria-label="Search properties"
              maxLength={100}
              placeholder="Search for locality, project, or builder..."
              value={q}
              {...ac.inputProps}
              className={`w-full bg-transparent pl-14 pr-4 ${py} text-[15px] text-neutral-800 placeholder:text-neutral-400 focus:outline-none`}
            />
          </div>

          {/* 3. Budget */}
          <SelectField
            label="Budget"
            placeholder="Budget"
            value={budget}
            onChange={(v) => setBudget(BUDGET_BANDS.some((b) => b.slug === v) ? (v as BudgetBandSlug) : '')}
            icon={IndianRupee}
            options={BUDGET_OPTIONS}
            py={py}
            className="order-3 border-b border-neutral-200 md:w-52 md:shrink-0 md:border-b-0"
          />

          {/* 4. Search */}
          <div className="order-4 p-1.5 md:flex md:items-center">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-brand-700 active:scale-[0.98] md:w-auto"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      <SuggestionList ac={ac} query={q} portal />
    </form>
  );
}