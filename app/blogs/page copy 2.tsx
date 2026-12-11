'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, Clock, Search, X } from 'lucide-react';

// ⚠️ Adjust this path to wherever your posts file lives
import { posts, type BlogPost } from '@/data/posts';

/* Style tokens. Swap `teal` for your brand colour. */
const glass =
    'border border-white/70 bg-white/60 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.18)] backdrop-blur-xl';
const glassOnImage = 'border border-white/25 bg-slate-950/40 text-white backdrop-blur-lg';
const focus =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2';

function PostCard({ post }: { post: BlogPost }) {
    return (
        <Link
            href={`/blog/${post.slug}`}
            className={`group flex h-full flex-col overflow-hidden rounded-3xl transition-shadow hover:shadow-[0_16px_40px_-12px_rgba(15,23,42,0.28)] ${glass} ${focus}`}
        >
            <div className="relative aspect-[16/10] overflow-hidden">
                <img
                    src={post.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium ${glassOnImage}`}>
                    {post.category}
                </span>
            </div>
            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="text-lg font-sans font-semibold leading-snug text-slate-900 group-hover:text-brand-600">
                    {post.title}
                </h3>
                {/* <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{post.excerpt}</p> */}
                <div className="mt-auto flex items-center gap-4 pt-5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {post.date}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {post.readTime} min read
                    </span>
                </div>
            </div>
        </Link>
    );
}

export default function BlogIndexPage() {
    const [category, setCategory] = useState('All');
    const [query, setQuery] = useState('');

    const categories = useMemo(() => {
        const counts = new Map<string, number>();
        posts.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
        return [
            { name: 'All', count: posts.length },
            ...Array.from(counts, ([name, count]) => ({ name, count })),
        ];
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return posts.filter((p) => {
            const matchCat = category === 'All' || p.category === category;
            const matchQuery = !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q);
            return matchCat && matchQuery;
        });
    }, [category, query]);

    const showFeatured = category === 'All' && !query.trim();
    const featured = showFeatured ? filtered[0] : undefined;
    const rest = showFeatured ? filtered.slice(1) : filtered;

    return (
        <main className="relative isolate min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
            {/* Colour blobs: gives the glass something to blur */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] overflow-hidden">
                {/* <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-teal-300/40 blur-3xl" /> */}
                {/* <div className="absolute -right-32 top-10 h-[380px] w-[380px] rounded-full bg-amber-200/50 blur-3xl" /> */}
                {/* <div className="absolute left-1/3 top-64 h-[300px] w-[300px] rounded-full bg-sky-200/40 blur-3xl" /> */}
            </div>

            {/* Header (pt assumes a fixed navbar; reduce if yours isn't) */}
            <header className="container-x pb-8 pt-28 md:pt-36">
                <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                    <div className="max-w-2xl">
                        <h1 className="text-2xl font-sans font-semibold tracking-tight md:text-4xl">
                            Property insights for smarter buying
                        </h1>
                        <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
                            Market trends, buying guides and listing advice from the OneMillionSqFt team.
                        </p>
                    </div>

                    <div className="relative w-full md:max-w-xs">
                        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search articles"
                            aria-label="Search articles"
                            className={`w-full rounded-full py-3 pl-11 pr-10 text-sm placeholder:text-slate-500 [&::-webkit-search-cancel-button]:hidden ${glass} ${focus}`}
                        />
                        {query && (
                            <button
                                type="button"
                                onClick={() => setQuery('')}
                                aria-label="Clear search"
                                className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 hover:bg-slate-900/10"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* Sticky glass category bar (top-20 clears a typical fixed navbar) */}
            <div className="sticky top-20 z-30 py-2">
                <div className="container-x">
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
                                    onClick={() => setCategory(c.name)}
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
                </div>
            </div>

            <section className="container-x pb-24 pt-6">
                {filtered.length === 0 && (
                    <div className={`rounded-3xl px-6 py-16 text-center ${glass}`}>
                        <h2 className="text-2xl font-semibold">No articles match your search</h2>
                        <p className="mx-auto mt-2 max-w-sm text-slate-600">
                            Try a different keyword, or clear the filters to see every article.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setCategory('All');
                                setQuery('');
                            }}
                            className={`mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 ${focus}`}
                        >
                            Clear filters
                        </button>
                    </div>
                )}

                {/* Featured: photo with a glass text panel */}
                {featured && (
                    <Link
                        href={`/blog/${featured.slug}`}
                        className={`group relative block overflow-hidden rounded-[2rem] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.45)] ${focus}`}
                    >
                        <div className="relative flex min-h-[460px] items-end p-4 sm:p-6 md:min-h-[520px] md:p-8">
                            <img
                                src={featured.image}
                                alt=""
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                            />
                            <div
                                aria-hidden
                                className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent"
                            />
                            <div className={`relative max-w-2xl rounded-3xl p-6 sm:p-8 ${glassOnImage}`}>
                                <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-medium">
                                    {featured.category}
                                </span>
                                <h2 className="mt-4 text-xl font-sans font-semibold leading-tight tracking-tight md:text-2xl">
                                    {featured.title}
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                                    {featured.excerpt}
                                </p>
                                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900">
                                        Read article
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 text-sm text-white/80">
                                        <Calendar className="h-4 w-4" />
                                        {featured.date}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 text-sm text-white/80">
                                        <Clock className="h-4 w-4" />
                                        {featured.readTime} min read
                                    </span>
                                </div>
                            </div>
                        </div>
                    </Link>
                )}

                {rest.length > 0 && (
                    <div className={featured ? 'mt-14' : ''}>
                        <h2 className="mb-6 text-2xl font-semibold tracking-tight">
                            {featured ? 'More articles' : `${rest.length} ${rest.length === 1 ? 'article' : 'articles'}`}
                        </h2>
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
                            {rest.map((post) => (
                                <PostCard key={post.id} post={post} />
                            ))}
                        </div>
                    </div>
                )}
            </section>
        </main>
    );
}