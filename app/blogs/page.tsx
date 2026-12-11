'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
    ArrowRight,
    ArrowUpRight,
    ArrowUp,
    Calendar,
    Clock,
    LayoutGrid,
    List,
    Newspaper,
    Pause,
    Play,
    Search,
    SearchX,
    X,
} from 'lucide-react';

// ⚠️ Adjust this path to wherever your posts file lives
import { posts, type BlogPost } from '@/data/posts';

/* -------------------------------------------------------------------------- */
/*  Config                                                                    */
/* -------------------------------------------------------------------------- */

const PAGE_SIZE = 6;
const POST_HREF = (slug: string) => `/blog/${slug}`;
// ⚠️ Point this at your contact / enquiry route
const CTA_HREF = '/contact';
// ⚠️ Height of your fixed navbar, so the ticker sits just beneath it
const NAV_OFFSET = 'pt-20';

type SortKey = 'latest' | 'quick';
type ViewKey = 'grid' | 'list';

const SORTS: { key: SortKey; label: string }[] = [
    { key: 'latest', label: 'Latest' },
    { key: 'quick', label: 'Quick reads' },
];

/* Style tokens. `brand-600` is your existing brand colour; focus ring stays teal. */
const glass =
    'border border-white/70 bg-white/60 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.18)] backdrop-blur-xl';
const glassOnImage = 'border border-white/25 bg-slate-950/40 text-white backdrop-blur-lg';
const focus =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2';

/* -------------------------------------------------------------------------- */
/*  News ticker                                                               */
/* -------------------------------------------------------------------------- */

type NewsItem = { title: string; link: string; source: string; publishedAt?: string };

/* Shown only while live news loads, or if the feed is unavailable.
   These are evergreen buyer tips, not news. */
const FALLBACK_NEWS: NewsItem[] = [
    { title: 'Buyer tip: always verify the project’s TN RERA registration before paying a booking amount', link: '/blogs', source: 'OneMillionSqFt' },
    { title: 'Buyer tip: check the title deed, encumbrance certificate and approved plan before you commit', link: '/blogs', source: 'OneMillionSqFt' },
    { title: 'Buyer tip: compare carpet area, not just super built-up area, when comparing prices', link: '/blogs', source: 'OneMillionSqFt' },
];

function timeAgo(iso?: string) {
    if (!iso) return '';
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return '';
    const mins = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.round(hrs / 24)}d ago`;
}

function NewsTicker() {
    const [items, setItems] = useState<NewsItem[]>(FALLBACK_NEWS);
    const [live, setLive] = useState(false);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        const ctrl = new AbortController();
        fetch('/api/chennai-news', { signal: ctrl.signal })
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((d: { items?: NewsItem[] }) => {
                if (d.items?.length) {
                    setItems(d.items);
                    setLive(true);
                }
            })
            .catch(() => { });
        return () => ctrl.abort();
    }, []);

    // Keep the scroll speed roughly constant regardless of how many headlines there are
    const duration = Math.max(40, items.length * 8);

    const renderItems = (hidden: boolean) =>
        items.map((n, i) => {
            const external = n.link.startsWith('http');
            const ago = timeAgo(n.publishedAt);
            return (
                <a
                    key={`${hidden ? 'b' : 'a'}-${i}`}
                    href={n.link}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    tabIndex={hidden ? -1 : 0}
                    className="inline-flex items-center gap-2 whitespace-nowrap px-5 text-sm text-slate-700 transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:underline"
                >
                    <span className="h-1 w-1 rounded-full bg-slate-400" aria-hidden />
                    <span className="font-medium">{n.title}</span>
                    {(n.source || ago) && (
                        <span className="text-xs text-slate-500">
                            {[n.source, ago].filter(Boolean).join(' · ')}
                        </span>
                    )}
                </a>
            );
        });

    return (
        <section aria-label="Chennai real estate news" className={`${NAV_OFFSET} relative z-20`}>
            <style>{`
                @keyframes mt-ticker { from { transform: translateX(0) } to { transform: translateX(-50%) } }
                .mt-ticker-track { animation: mt-ticker var(--mt-dur) linear infinite; }
                .mt-ticker:hover .mt-ticker-track,
                .mt-ticker:focus-within .mt-ticker-track { animation-play-state: paused; }
                .mt-ticker-mask {
                    -webkit-mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent);
                    mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent);
                }
                @media (prefers-reduced-motion: reduce) {
                    .mt-ticker-track { animation: none; }
                    .mt-ticker-mask { overflow-x: auto; }
                }
            `}</style>

            <div className="mt-ticker border-y border-white/70 bg-white/70 backdrop-blur-xl">
                <div className="container-x flex items-center gap-3 py-2">
                    <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                        {live ? (
                            <span className="relative flex h-2 w-2" aria-hidden>
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>
                        ) : (
                            <Newspaper className="h-3.5 w-3.5" aria-hidden />
                        )}
                        <span className="hidden sm:inline">Chennai Real Estate</span>
                        <span className="sm:hidden">Real Estate</span>
                    </span>

                    <div className="mt-ticker-mask min-w-0 flex-1 overflow-hidden">
                        <div
                            className="mt-ticker-track flex w-max"
                            style={
                                {
                                    '--mt-dur': `${duration}s`,
                                    animationPlayState: paused ? 'paused' : undefined,
                                } as React.CSSProperties
                            }
                        >
                            <div className="flex">{renderItems(false)}</div>
                            <div className="flex" aria-hidden>
                                {renderItems(true)}
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setPaused((p) => !p)}
                        aria-label={paused ? 'Resume news ticker' : 'Pause news ticker'}
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-slate-900/10 ${focus}`}
                    >
                        {paused ? <Play className="h-3.5 w-3.5" aria-hidden /> : <Pause className="h-3.5 w-3.5" aria-hidden />}
                    </button>
                </div>
            </div>
        </section>
    );
}

/* -------------------------------------------------------------------------- */
/*  Small pieces                                                              */
/* -------------------------------------------------------------------------- */

/* Fades + lifts children in once they scroll into view */
function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShown(true);
                    io.disconnect();
                }
            },
            { rootMargin: '0px 0px -60px 0px', threshold: 0.05 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${delay}ms` }}
            className={`h-full transition duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                }`}
        >
            {children}
        </div>
    );
}

/* Highlights the search term inside a string */
function Highlight({ text, query }: { text: string; query: string }) {
    const q = query.trim();
    if (!q) return <>{text}</>;
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escaped})`, 'ig'));
    return (
        <>
            {parts.map((part, i) =>
                part.toLowerCase() === q.toLowerCase() ? (
                    <mark key={i} className="rounded bg-amber-200/80 px-0.5 text-inherit">
                        {part}
                    </mark>
                ) : (
                    <span key={i}>{part}</span>
                )
            )}
        </>
    );
}

function Meta({ post, className = '' }: { post: BlogPost; className?: string }) {
    return (
        <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${className}`}>
            <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden />
                {post.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden />
                {post.readTime} min read
            </span>
        </div>
    );
}

function PostCard({ post, query, list }: { post: BlogPost; query: string; list: boolean }) {
    return (
        <Link
            href={POST_HREF(post.slug)}
            className={`group flex h-full flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-12px_rgba(15,23,42,0.28)] ${list ? 'sm:flex-row' : ''
                } ${glass} ${focus}`}
        >
            <div
                className={`relative overflow-hidden ${list ? 'aspect-[16/10] sm:aspect-auto sm:min-h-[200px] sm:w-72 sm:shrink-0' : 'aspect-[16/10]'
                    }`}
            >
                <img
                    src={post.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium ${glassOnImage}`}>
                    {post.category}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-lg font-sans font-semibold leading-snug text-slate-900 transition-colors group-hover:text-brand-600">
                    <Highlight text={post.title} query={query} />
                </h3>
                <p className={`mt-2 text-sm leading-relaxed text-slate-600 ${list ? 'line-clamp-3' : 'line-clamp-2'}`}>
                    <Highlight text={post.excerpt} query={query} />
                </p>

                <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs text-slate-500">
                    <Meta post={post} />
                    <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600"
                        aria-hidden
                    />
                </div>
            </div>
        </Link>
    );
}

function FeaturedPost({ post }: { post: BlogPost }) {
    return (
        <Link
            href={POST_HREF(post.slug)}
            className={`group relative block overflow-hidden rounded-[2rem] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.45)] ${focus}`}
        >
            <div className="relative flex min-h-[460px] items-end justify-end p-4 sm:p-6 md:min-h-[540px] md:p-8">
                <img
                    src={post.image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                />
                <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-transparent"
                />

                <div className={`relative max-w-2xl rounded-3xl p-6 sm:p-8 ${glassOnImage}`}>
                    <div className="flex items-center gap-2 text-xs font-medium">
                        <span className="rounded-full bg-white px-3 py-1 text-slate-900">Latest</span>
                        <span className="rounded-full bg-white/20 px-3 py-1">{post.category}</span>
                    </div>
                    <h2 className="mt-4 text-xl font-sans font-semibold leading-tight tracking-tight md:text-2xl">
                        {post.title}
                    </h2>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/85 sm:text-base">
                        {post.excerpt}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900">
                            Read article
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                        </span>
                        <Meta post={post} className="text-sm text-white/80" />
                    </div>
                </div>
            </div>
        </Link>
    );
}

function EmptyState({ onReset }: { onReset: () => void }) {
    return (
        <div className={`rounded-3xl px-6 py-16 text-center ${glass}`}>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-900/5 text-slate-500">
                <SearchX className="h-5 w-5" aria-hidden />
            </div>
            <h2 className="text-xl font-semibold">No articles match your search</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600">
                Try a different keyword, or clear the filters to see every article.
            </p>
            <button
                type="button"
                onClick={onReset}
                className={`mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700 ${focus}`}
            >
                Clear filters
            </button>
        </div>
    );
}

function CtaBanner() {
    return (
        <div className="relative mt-16 overflow-hidden rounded-[2rem] bg-slate-800 px-6 py-12 text-white sm:px-12 md:py-14">
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="max-w-xl">
                    <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                        Looking at a specific property?
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-white/70 md:text-base">
                        Tell us what you&apos;re considering and our team will help you check the details before you decide.
                    </p>
                </div>
                <Link
                    href={CTA_HREF}
                    className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900`}
                >
                    Talk to our team
                    <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
            </div>
        </div>
    );
}

function BackToTop() {
    const [show, setShow] = useState(false);

    useEffect(() => {
        const onScroll = () => setShow(window.scrollY > 800);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            tabIndex={show ? 0 : -1}
            className={`fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full text-slate-900 transition duration-300 hover:-translate-y-0.5 ${glass} ${focus} ${show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
                }`}
        >
            <ArrowUp className="h-4 w-4" aria-hidden />
        </button>
    );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function BlogIndexPage() {
    const [category, setCategory] = useState('All');
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState<SortKey>('latest');
    const [view, setView] = useState<ViewKey>('grid');
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [ready, setReady] = useState(false); // true once URL params have been read
    const searchRef = useRef<HTMLInputElement>(null);

    /* Press "/" anywhere (outside inputs) to jump to search */
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const el = e.target as HTMLElement | null;
            const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
            if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
                e.preventDefault();
                searchRef.current?.focus();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const categories = useMemo(() => {
        const counts = new Map<string, number>();
        posts.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
        return [
            { name: 'All', count: posts.length },
            ...Array.from(counts, ([name, count]) => ({ name, count })),
        ];
    }, []);

    /* Restore filters from the URL once, so shared links reopen the same view */
    useEffect(() => {
        const sp = new URLSearchParams(window.location.search);
        const c = sp.get('category');
        if (c && categories.some((x) => x.name === c)) setCategory(c);
        setQuery(sp.get('q') ?? '');
        if (sp.get('sort') === 'quick') setSort('quick');
        if (sp.get('view') === 'list') setView('list');
        setReady(true);
    }, [categories]);

    /* Keep the URL in sync (replaceState: no history spam while typing) */
    useEffect(() => {
        if (!ready) return;
        const sp = new URLSearchParams();
        if (category !== 'All') sp.set('category', category);
        if (query.trim()) sp.set('q', query.trim());
        if (sort !== 'latest') sp.set('sort', sort);
        if (view !== 'grid') sp.set('view', view);
        const qs = sp.toString();
        window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
    }, [ready, category, query, sort, view]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = posts.filter((p) => {
            const matchCat = category === 'All' || p.category === category;
            const matchQuery =
                !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q);
            return matchCat && matchQuery;
        });
        return sort === 'quick'
            ? [...list].sort((a, b) => Number(a.readTime) - Number(b.readTime))
            : list;
    }, [category, query, sort]);

    const showFeatured = category === 'All' && !query.trim() && sort === 'latest';
    const featured = showFeatured ? filtered[0] : undefined;
    const rest = showFeatured ? filtered.slice(1) : filtered;
    const shown = rest.slice(0, visible);
    const remaining = rest.length - shown.length;
    const isFiltered = category !== 'All' || !!query.trim();

    const changeCategory = (name: string) => {
        setCategory(name);
        setVisible(PAGE_SIZE);
    };
    const changeQuery = (value: string) => {
        setQuery(value);
        setVisible(PAGE_SIZE);
    };
    const changeSort = (value: SortKey) => {
        setSort(value);
        setVisible(PAGE_SIZE);
    };
    const reset = () => {
        setCategory('All');
        setQuery('');
        setSort('latest');
        setVisible(PAGE_SIZE);
    };

    return (
        <main className="relative isolate min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
            {/* Soft colour wash so the glass has something to blur */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] overflow-hidden">
                {/* <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-teal-200/40 blur-3xl" /> */}
                {/* <div className="absolute -right-32 top-10 h-[380px] w-[380px] rounded-full bg-amber-100/60 blur-3xl" /> */}
            </div>

            {/* Live news ticker, directly under the fixed navbar */}
            <NewsTicker />

            {/* Header (top padding reduced because the ticker now clears the navbar) */}
            <header className="container-x pb-8 pt-10 md:pt-14">
                <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-2xl">
                        <h1 className="text-3xl font-semibold tracking-tight md:text-5xl md:leading-[1.1]">
                            Property insights for smarter buying
                        </h1>
                        <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
                            Market trends, buying guides and listing advice from the OneMillionSqFt team.
                        </p>
                    </div>

                    <div className="relative w-full md:max-w-xs">
                        <Search
                            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                            aria-hidden
                        />
                        <input
                            ref={searchRef}
                            type="search"
                            value={query}
                            onChange={(e) => changeQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Escape' && changeQuery('')}
                            placeholder="Search articles"
                            aria-label="Search articles"
                            className={`w-full rounded-full py-3 pl-11 pr-12 text-sm placeholder:text-slate-500 [&::-webkit-search-cancel-button]:hidden ${glass} ${focus}`}
                        />
                        {query ? (
                            <button
                                type="button"
                                onClick={() => changeQuery('')}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 hover:bg-slate-900/10"
                            >
                                <X className="h-3.5 w-3.5" aria-hidden />
                            </button>
                        ) : (
                            <kbd
                                aria-hidden
                                className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-slate-300 bg-white/70 px-1.5 text-xs font-medium text-slate-500 md:block"
                            >
                                /
                            </kbd>
                        )}
                    </div>
                </div>
            </header>

            {/* Sticky glass category bar (top-20 clears a typical fixed navbar) */}
            <div className="sticky top-20 z-30 py-2">
                <div className="container-x flex items-center justify-between gap-4">
                    <nav
                        aria-label="Filter by category"
                        className={`flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${glass}`}
                    >
                        {categories.map((c) => {
                            const active = category === c.name;
                            return (
                                <button
                                    key={c.name}
                                    type="button"
                                    onClick={() => changeCategory(c.name)}
                                    aria-pressed={active}
                                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${focus} ${active
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                                        }`}
                                >
                                    {c.name}
                                    <span className={`text-xs tabular-nums ${active ? 'text-white/70' : 'text-slate-400'}`}>
                                        {c.count}
                                    </span>
                                </button>
                            );
                        })}
                    </nav>

                    {/* Sort + view controls (desktop; hidden on small screens to keep the bar clean) */}
                    <div className="hidden shrink-0 items-center gap-2 md:flex">
                        <div role="group" aria-label="Sort articles" className={`flex gap-1 rounded-full p-1.5 ${glass}`}>
                            {SORTS.map((s) => (
                                <button
                                    key={s.key}
                                    type="button"
                                    onClick={() => changeSort(s.key)}
                                    aria-pressed={sort === s.key}
                                    className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${focus} ${sort === s.key
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                                        }`}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>
                        <div role="group" aria-label="Layout" className={`flex gap-1 rounded-full p-1.5 ${glass}`}>
                            {(
                                [
                                    { key: 'grid', label: 'Grid view', Icon: LayoutGrid },
                                    { key: 'list', label: 'List view', Icon: List },
                                ] as const
                            ).map(({ key, label, Icon }) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setView(key)}
                                    aria-pressed={view === key}
                                    aria-label={label}
                                    className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${focus} ${view === key
                                        ? 'bg-slate-900 text-white'
                                        : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                                        }`}
                                >
                                    <Icon className="h-4 w-4" aria-hidden />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Screen-reader announcement of result changes */}
                    <p aria-live="polite" className="sr-only">
                        {filtered.length} {filtered.length === 1 ? 'article' : 'articles'} found
                    </p>
                </div>
            </div>

            <section className="container-x pb-24 pt-6">
                {filtered.length === 0 && <EmptyState onReset={reset} />}

                {featured && (
                    <Reveal>
                        <FeaturedPost post={featured} />
                    </Reveal>
                )}

                {rest.length > 0 && (
                    <div className={featured ? 'mt-14' : ''}>
                        <div className="mb-6 flex items-baseline justify-between gap-4">
                            <h2 className="text-2xl font-semibold tracking-tight">
                                {featured
                                    ? 'More articles'
                                    : `${rest.length} ${rest.length === 1 ? 'article' : 'articles'}`}
                            </h2>
                            {(isFiltered || sort !== 'latest') && (
                                <button
                                    type="button"
                                    onClick={reset}
                                    className={`rounded-full px-3 py-1 text-sm font-medium text-slate-600 hover:text-slate-900 ${focus}`}
                                >
                                    Clear filters
                                </button>
                            )}
                        </div>

                        <div
                            className={`grid grid-cols-1 gap-6 ${view === 'grid' ? 'sm:grid-cols-2' : ''}`}
                        >
                            {shown.map((post, i) => (
                                <Reveal key={post.id} delay={(i % 2) * 80}>
                                    <PostCard post={post} query={query} list={view === 'list'} />
                                </Reveal>
                            ))}
                        </div>

                        {remaining > 0 && (
                            <div className="mt-10 flex justify-center">
                                <button
                                    type="button"
                                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                                    className={`rounded-full px-6 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-white/90 ${glass} ${focus}`}
                                >
                                    Show more articles ({remaining} left)
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {filtered.length > 0 && <CtaBanner />}
            </section>

            <BackToTop />
        </main>
    );
}