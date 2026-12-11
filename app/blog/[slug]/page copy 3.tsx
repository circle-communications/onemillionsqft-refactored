'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    Calendar,
    Check,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    Clock,
    Facebook,
    Lightbulb,
    Link2,
    Linkedin,
    List,
    Mail,
    MapPin,
    Phone,
    RotateCcw,
    Twitter,
} from 'lucide-react';

// ⚠️ Adjust this path to wherever your posts file lives
import { posts as allPosts, type Block, type BlogPost } from '@/data/posts';
import { LeadSubmitError, submitLead } from '@/lib/leads/client';
import { Honeypot } from '@/components/layout/Honeypot';

/* -------------------------------------------------------------------------- */
/*  Tokens & constants                                                        */
/* -------------------------------------------------------------------------- */

const glass =
    'border border-white/70 bg-white/60 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.18)] backdrop-blur-xl';
const glassOnImage = 'border border-white/25 bg-slate-950/40 text-white backdrop-blur-lg';
const focus =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2';

const CONTACT = {
    email: 'enquiries@onemillionsqft.com',
    phone: '+91 8925343397',
    phoneHref: 'tel:+918925343397',
    location: 'Bengaluru | Chennai',
};

const DEFAULT_AUTHOR = {
    name: 'Editorial Team',
    role: 'Real Estate Insights',
    avatar: 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=200',
};

const DEFAULT_CTA = {
    title: 'Want a second opinion before you commit?',
    text: 'Share the property or locality you are considering and our team will help you check approvals, pricing and the fine print.',
    closing: 'No pressure, just clear answers.',
};

/* Placeholder content used when a post has no `body` of its own.
   Replace by adding a real `body: Block[]` to each post in the data file. */
const buildTakeaways = (): string[] => [
    'Verify approvals, title and RERA registration before paying any token amount.',
    'Compare quoted rates with recent registered transactions in the same micro-market.',
    'Visit the location at different times of day before you decide.',
];

const buildBody = (others: BlogPost[]): Block[] => [
    {
        type: 'p',
        text: 'Buyer behaviour has shifted noticeably over the past few quarters. Households are comparing neighbourhoods more carefully, asking sharper questions about long-term value, and relying less on hearsay and more on verified data. For anyone entering the market, that is good news: the more informed the buyer, the fairer the deal.',
    },
    { type: 'h2', text: 'What is actually changing on the ground' },
    {
        type: 'p',
        text: 'Infrastructure upgrades, new transit corridors and the rise of mixed-use developments are quietly redrawing the map of desirable addresses. Areas that were overlooked a few years ago now sit within a short commute of major employment hubs, and prices are beginning to reflect it.',
    },
    ...(others[0]
        ? ([
            {
                type: 'image',
                src: others[0].image,
                caption: 'Well-planned communities continue to draw steady demand from end-users and investors alike.',
            },
        ] as Block[])
        : []),
    {
        type: 'quote',
        text: 'The best purchase is rarely the cheapest one. It is the one that still makes sense ten years from now.',
        cite: 'Our research desk',
    },
    { type: 'h2', text: 'A practical checklist before you commit' },
    {
        type: 'list',
        items: [
            'Verify title, approvals and RERA registration before paying any token amount.',
            'Visit the location at different times of day to judge traffic, noise and daylight.',
            'Compare the quoted rate with recent registered transactions nearby.',
            'Budget for registration, maintenance deposits and interiors, not just the sticker price.',
            'Ask for the builder’s delivery track record on earlier projects.',
        ],
    },
    {
        type: 'p',
        text: 'None of these steps are glamorous, but together they remove most of the risk from a purchase that will likely be the largest financial decision of your year. Take your time, document everything and never let urgency be manufactured for you.',
    },
    ...(others[1]
        ? ([
            {
                type: 'image',
                src: others[1].image,
                caption: 'Thoughtful design and quality of finish continue to hold resale value.',
            },
        ] as Block[])
        : []),
    { type: 'h2', text: 'The road ahead' },
    {
        type: 'p',
        text: 'Looking forward, expect demand to stay concentrated in well-connected, well-managed developments, while weaker projects face longer selling cycles. If you are unsure where to begin, speak with an advisor who can walk you through the numbers, not just the brochure.',
    },
];

const slugify = (s: string) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/*  Building blocks                                                           */
/* -------------------------------------------------------------------------- */

/** Key takeaways: a summary panel readers can scan in five seconds. */
function Takeaways({ items }: { items: string[] }) {
    return (
        <aside className="mb-12 overflow-hidden rounded-3xl bg-brand-50/70 ring-1 ring-brand-700/10 backdrop-blur-xl">
            <div className="flex items-center gap-3 border-b border-brand-700/10 px-6 py-4 sm:px-7">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white">
                    <Lightbulb className="h-4 w-4" aria-hidden />
                </span>
                <h2 className="text-md font-sans font-semibold text-slate-900">Key takeaways</h2>
            </div>
            <ul className="divide-y divide-brand-700/10">
                {items.map((t, i) => (
                    <li key={i} className="flex gap-3 px-6 py-3.5 text-[13.5px] leading-relaxed text-slate-800 sm:px-7">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
                        <span>{t}</span>
                    </li>
                ))}
            </ul>
        </aside>
    );
}

/** Lists render as a checklist readers can tick off as they work through it. */
function Checklist({ items }: { items: string[] }) {
    const [done, setDone] = useState<Set<number>>(new Set());
    const pct = Math.round((done.size / items.length) * 100);

    const toggle = (i: number) =>
        setDone((prev) => {
            const next = new Set(prev);
            next.has(i) ? next.delete(i) : next.add(i);
            return next;
        });

    return (
        <div className={`my-10 overflow-hidden rounded-3xl ${glass}`}>
            <div className="border-b border-slate-200/70 px-5 py-4 sm:px-7">
                <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold text-slate-900">
                        {done.size === items.length ? 'All done' : 'Tick items off as you go'}
                    </p>
                    <div className="flex items-center gap-3">
                        <span className="text-xs tabular-nums text-slate-500">
                            {done.size} of {items.length}
                        </span>
                        {done.size > 0 && (
                            <button
                                type="button"
                                onClick={() => setDone(new Set())}
                                aria-label="Reset checklist"
                                className={`flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-900/10 ${focus}`}
                            >
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                            </button>
                        )}
                    </div>
                </div>
                <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    aria-label="Checklist progress"
                    className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-900/10"
                >
                    <div className="h-full rounded-full bg-brand-600 transition-[width] duration-300" style={{ width: `${pct}%` }} />
                </div>
            </div>

            <ol className="divide-y divide-slate-200/70">
                {items.map((it, i) => {
                    const checked = done.has(i);
                    return (
                        <li key={i}>
                            <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                onClick={() => toggle(i)}
                                className={`flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-white/60 sm:px-7 ${focus} focus-visible:ring-inset focus-visible:ring-offset-0`}
                            >
                                <span
                                    aria-hidden
                                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors ${checked
                                        ? 'bg-brand-600 text-white'
                                        : 'bg-slate-900/5 text-slate-600 ring-1 ring-slate-300'
                                        }`}
                                >
                                    {checked ? <Check className="h-4 w-4" /> : i + 1}
                                </span>
                                <span
                                    className={`text-[15px] leading-relaxed transition-colors ${checked ? 'text-slate-400 line-through decoration-slate-300' : 'text-slate-800'
                                        }`}
                                >
                                    {it}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}

function ContactCta({ title, text, closing }: { title: string; text: string; closing?: string }) {
    return (
        <div className="relative my-14 overflow-hidden rounded-3xl bg-slate-900 p-6 text-white sm:p-8">
            <div aria-hidden className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-zinc-500/40 blur-3xl" />
            <div className="relative grid gap-8 md:grid-cols-5 md:items-center">
                <div className="md:col-span-3">
                    <h2 className="text-lg font-semibold leading-tight md:text-xl text-brand-500">{title}</h2>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80">{text}</p>
                    {closing && <p className="mt-3 font-medium">{closing}</p>}
                </div>
                <ul className={`space-y-3 rounded-2xl p-5 text-sm md:col-span-2 ${glassOnImage}`}>
                    <li className="flex items-center gap-3">
                        <Mail className="h-4 w-4 shrink-0" aria-hidden />
                        <a href={`mailto:${CONTACT.email}`} className="break-all hover:underline">
                            {CONTACT.email}
                        </a>
                    </li>
                    <li className="flex items-center gap-3">
                        <Phone className="h-4 w-4 shrink-0" aria-hidden />
                        <a href={CONTACT.phoneHref} className="hover:underline">
                            {CONTACT.phone}
                        </a>
                    </li>
                    <li className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 shrink-0" aria-hidden />
                        <span>{CONTACT.location}</span>
                    </li>
                </ul>
            </div>
        </div>
    );
}

function TocList({
    headings,
    activeId,
    onJump,
}: {
    headings: { id: string; text: string }[];
    activeId: string;
    onJump: (id: string) => void;
}) {
    return (
        <ol className="space-y-1">
            {headings.map((h) => {
                const active = activeId === h.id;
                return (
                    <li key={h.id}>
                        <a
                            href={`#${h.id}`}
                            onClick={(e) => {
                                e.preventDefault();
                                onJump(h.id);
                            }}
                            aria-current={active ? 'location' : undefined}
                            className={`flex items-start gap-2 rounded-xl px-3 py-2 text-[13px] leading-snug transition-colors ${focus} ${active
                                ? 'bg-slate-900 font-medium text-white'
                                : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'
                                }`}
                        >
                            <ChevronRight className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${active ? 'opacity-100' : 'opacity-40'}`} aria-hidden />
                            <span>{h.text}</span>
                        </a>
                    </li>
                );
            })}
        </ol>
    );
}

function RelatedCard({ p }: { p: BlogPost }) {
    return (
        <Link
            href={`/blog/${p.slug}`}
            className={`group flex h-full flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-12px_rgba(15,23,42,0.28)] ${glass} ${focus}`}
        >
            <div className="relative aspect-[16/10] overflow-hidden">
                <img
                    src={p.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium ${glassOnImage}`}>
                    {p.category}
                </span>
            </div>
            <div className="flex flex-1 flex-col p-5">
                <h3 className="text-md font-sans font-semibold transition-colors group-hover:text-brand-600">{p.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{p.excerpt}</p>
                <p className="mt-auto flex items-center gap-4 pt-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" aria-hidden />
                        {p.date}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" aria-hidden />
                        {p.readTime} min read
                    </span>
                </p>
            </div>
        </Link>
    );
}

function PrevNext({ prev, next }: { prev?: BlogPost; next?: BlogPost }) {
    if (!prev && !next) return null;
    const card = `group flex h-full flex-col gap-1 rounded-2xl p-5 transition-colors hover:bg-white/90 ${glass} ${focus}`;
    return (
        <nav aria-label="More articles" className="mt-10 grid gap-4 sm:grid-cols-2">
            {prev ? (
                <Link href={`/blog/${prev.slug}`} className={card}>
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                        <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden />
                        Previous article
                    </span>
                    <span className="font-semibold leading-snug text-sm">{prev.title}</span>
                </Link>
            ) : (
                <span className="hidden sm:block" />
            )}
            {next && (
                <Link href={`/blog/${next.slug}`} className={`${card} sm:items-end sm:text-right`}>
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                        Next article
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                    <span className="font-semibold leading-snug text-sm">{next.title}</span>
                </Link>
            )}
        </nav>
    );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function BlogDetailPage() {
    const params = useParams<{ slug: string | string[] }>();
    const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;

    const [progress, setProgress] = useState(0);
    const [copied, setCopied] = useState(false);
    const [shareUrl, setShareUrl] = useState('');
    const [activeId, setActiveId] = useState('');
    const [subEmail, setSubEmail] = useState('');
    const [subTrap, setSubTrap] = useState('');
    const [subStatus, setSubStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
    const [subError, setSubError] = useState('');

    const raw = useMemo(() => allPosts.find((p) => p.slug === slug), [slug]);
    const related = useMemo(() => allPosts.filter((p) => p.slug !== slug).slice(0, 3), [slug]);

    const { prev, next } = useMemo(() => {
        const i = allPosts.findIndex((p) => p.slug === slug);
        return { prev: i > 0 ? allPosts[i - 1] : undefined, next: i >= 0 ? allPosts[i + 1] : undefined };
    }, [slug]);

    const post = useMemo(() => {
        if (!raw) return undefined;
        return {
            ...raw,
            author: raw.author ?? DEFAULT_AUTHOR,
            tags: raw.tags ?? [raw.category, 'Real Estate', 'Chennai'],
            takeaways: raw.takeaways ?? buildTakeaways(),
            body: raw.body ?? buildBody(related),
        };
    }, [raw, related]);

    /* Table of contents, built from the h2 blocks */
    const { headings, headingIds } = useMemo(() => {
        const list: { id: string; text: string }[] = [];
        const ids = new Map<number, string>();
        post?.body.forEach((b, i) => {
            if (b.type !== 'h2') return;
            const base = slugify(b.text) || `section-${list.length + 1}`;
            const id = list.some((h) => h.id === base) ? `${base}-${list.length + 1}` : base;
            list.push({ id, text: b.text });
            ids.set(i, id);
        });
        return { headings: list, headingIds: ids };
    }, [post]);

    const hasCtaBlock = useMemo(() => post?.body.some((b) => b.type === 'cta') ?? false, [post]);

    useEffect(() => {
        setShareUrl(window.location.href);
    }, [slug]);

    useEffect(() => {
        const onScroll = () => {
            const h = document.documentElement;
            const max = h.scrollHeight - h.clientHeight;
            setProgress(max > 0 ? (h.scrollTop / max) * 100 : 0);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    /* Scroll-spy: highlight the section currently being read */
    useEffect(() => {
        if (!headings.length) return;
        const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (e.isIntersecting) setActiveId(e.target.id);
                });
            },
            { rootMargin: '-15% 0px -70% 0px' },
        );
        els.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, [headings]);

    const jumpTo = (id: string) => {
        document.getElementById(id)?.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
        });
        setActiveId(id);
    };

    const backToTop = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            /* ignore */
        }
    };

    if (!post) {
        return (
            <section className="min-h-screen bg-slate-50 px-4 py-40 text-center">
                <h1 className="text-3xl font-semibold text-slate-900">Article not found</h1>
                <p className="mx-auto mt-3 max-w-sm text-slate-600">
                    This article may have moved or been removed. Browse our latest guides instead.
                </p>
                <Link
                    href="/blogs"
                    className={`mt-8 inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 ${focus}`}
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden /> Back to all articles
                </Link>
            </section>
        );
    }

    const shareLinks = [
        { Icon: Facebook, label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}` },
        { Icon: Twitter, label: 'Twitter', href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}` },
        { Icon: Linkedin, label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}` },
    ];
    const shareBtn = `flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-900 hover:text-white ${focus}`;

    return (
        <article className="relative isolate min-h-screen overflow-x-clip bg-slate-50 text-slate-900">
            {/* Reading progress */}
            <div className="fixed left-0 top-0 z-[60] h-0.5 w-full" role="presentation">
                <div className="h-full bg-teal-600 transition-[width] duration-150" style={{ width: `${progress}%` }} />
            </div>

            {/* Colour blobs: gives the glass something to blur */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] overflow-hidden">
                {/* <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-teal-200/40 blur-3xl" /> */}
                {/* <div className="absolute -right-32 top-10 h-[480px] w-[380px] rounded-full bg-amber-200/50 blur-3xl" /> */}
            </div>

            {/* Header (pt assumes a fixed navbar; reduce if yours isn't) */}
            <header className="container-mx pb-10 pt-28 md:pt-36">
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
                    <Link href="/blogs" className={`rounded-md hover:text-slate-900 ${focus}`}>
                        Articles
                    </Link>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                    <span className="rounded-full bg-teal-600/10 px-3 py-0.5 text-xs font-medium text-teal-800 ring-1 ring-teal-700/20">
                        {post.category}
                    </span>
                </nav>

                <h1 className="mt-6 text-xl font-sans font-semibold leading-[1.2] tracking-tight md:text-4xl">
                    {post.title}
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-base">{post.excerpt}</p>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
                    <div className="flex items-center gap-3">
                        <img src={post.author.avatar} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-white" />
                        <div>
                            <p className="text-sm font-semibold">{post.author.name}</p>
                            <p className="text-xs text-slate-500">{post.author.role}</p>
                        </div>
                        <span aria-hidden className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />
                        <p className="hidden flex-wrap items-center gap-x-4 text-xs text-slate-500 sm:flex">
                            <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5" aria-hidden />
                                {post.date}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5" aria-hidden />
                                {post.readTime} min read
                            </span>
                        </p>
                    </div>

                    <div className={`inline-flex items-center gap-1 rounded-full p-1 ${glass}`}>
                        {shareLinks.map(({ Icon, href, label }) => (
                            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`Share on ${label}`} className={shareBtn}>
                                <Icon className="h-4 w-4" aria-hidden />
                            </a>
                        ))}
                        <button type="button" onClick={copyLink} aria-label="Copy link" className={shareBtn}>
                            {copied ? <Check className="h-4 w-4" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />}
                        </button>
                        <span role="status" className="sr-only">
                            {copied ? 'Link copied' : ''}
                        </span>
                    </div>
                </div>

                {/* Meta line for small screens */}
                <p className="mt-5 flex items-center gap-4 text-xs text-slate-500 sm:hidden">
                    <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" aria-hidden />
                        {post.date}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" aria-hidden />
                        {post.readTime} min read
                    </span>
                </p>
            </header>

            {/* Hero image */}
            <div className="container-mx">
                <div className="overflow-hidden rounded-[2rem] shadow-[0_24px_60px_-20px_rgba(15,23,42,0.4)]">
                    <img src={post.image} alt={post.title} className="aspect-[16/10] w-full object-cover md:aspect-[21/9]" />
                </div>
            </div>

            {/* Body */}
            <section className="container-mx py-12 md:py-16">
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
                    <div className="min-w-0 lg:col-span-8">
                        {/* Mobile table of contents */}
                        {headings.length > 1 && (
                            <details className={`group mb-8 rounded-2xl lg:hidden ${glass}`}>
                                <summary
                                    className={`flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-sm font-semibold [&::-webkit-details-marker]:hidden ${focus}`}
                                >
                                    <span className="inline-flex items-center gap-2">
                                        <List className="h-4 w-4" aria-hidden />
                                        In this article
                                    </span>
                                    <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden />
                                </summary>
                                <div className="px-2 pb-3">
                                    <TocList headings={headings} activeId={activeId} onJump={jumpTo} />
                                </div>
                            </details>
                        )}

                        <Takeaways items={post.takeaways} />

                        {/* Content blocks */}
                        <div className="space-y-6">
                            {post.body.map((b, i) => {
                                switch (b.type) {
                                    case 'p':
                                        return (
                                            <p
                                                key={i}
                                                className={`leading-7 ${i === 0 ? 'text-base leading-7 text-slate-800' : 'text-[15px] text-slate-700'
                                                    }`}
                                            >
                                                {b.text}
                                            </p>
                                        );
                                    case 'h2':
                                        return (
                                            <h2
                                                key={i}
                                                id={headingIds.get(i)}
                                                className="scroll-mt-28 border-t border-slate-200 pt-8 text-lg font-semibold leading-tight tracking-tight md:text-xl"
                                            >
                                                {b.text}
                                            </h2>
                                        );
                                    case 'quote':
                                        return (
                                            <blockquote
                                                key={i}
                                                className="relative my-14 overflow-hidden rounded-2xl bg-slate-300 px-7 py-9 sm:px-12 sm:py-12"
                                            >
                                                {/* Decorative accent */}
                                                <div className="absolute left-0 top-0 h-full w-1.5 bg-brand-600" />

                                                {/* Background quotation mark */}
                                                <span
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute -right-2 -top-12 select-none font-serif text-[240px] font-bold leading-none text-white/20"
                                                >
                                                    ”
                                                </span>

                                                <div className="relative z-10">
                                                    <div className="mb-7 flex items-center gap-3">
                                                        {/* <span className="h-[2px] w-8 bg-brand-600" /> */}
                                                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">
                                                            Key Insight
                                                        </span>
                                                    </div>

                                                    <p className="font-serif text-lg font-medium leading-relaxed tracking-tight text-brand-500 sm:text-2xl md:text-2xl">
                                                        {b.text}
                                                    </p>

                                                    {b.cite && (
                                                        <footer className="mt-8 flex items-center gap-3">
                                                            <span className="h-[2px] w-8 bg-brand-600" />
                                                            <span className="text-sm font-medium tracking-wide text-black">
                                                                {b.cite}
                                                            </span>
                                                        </footer>
                                                    )}
                                                </div>
                                            </blockquote>
                                        );
                                    case 'image':
                                        return (
                                            <figure key={i} className="my-10">
                                                <img
                                                    src={b.src}
                                                    alt={b.caption}
                                                    loading="lazy"
                                                    className="aspect-[16/10] w-full rounded-3xl object-cover shadow-[0_16px_40px_-16px_rgba(15,23,42,0.35)]"
                                                />
                                                <figcaption className="mt-3 text-sm leading-relaxed text-slate-500">{b.caption}</figcaption>
                                            </figure>
                                        );
                                    case 'list':
                                        return <Checklist key={i} items={b.items} />;
                                    case 'cta':
                                        return <ContactCta key={i} title={b.title} text={b.text} closing={b.closing} />;
                                    default:
                                        return null;
                                }
                            })}
                        </div>

                        {!hasCtaBlock && <ContactCta {...DEFAULT_CTA} />}

                        {/* Tags */}
                        <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-8">
                            <span className="mr-1 text-sm text-slate-500">Filed under</span>
                            {post.tags.map((t) => (
                                <span key={t} className="rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                                    {t}
                                </span>
                            ))}
                        </div>

                        {/* Author box */}
                        <div className={`mt-8 rounded-3xl p-6 sm:p-8 ${glass}`}>
                            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                                <img src={post.author.avatar} alt="" className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-white" />
                                <div>
                                    <p className="text-xs text-slate-500">Written by</p>
                                    <h3 className="text-base font-semibold">{post.author.name}</h3>
                                    <p className="text-sm text-slate-600">{post.author.role}</p>
                                    <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                                        Helping buyers and investors make confident, well-informed property decisions through clear, data-led insight.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <PrevNext prev={prev} next={next} />
                    </div>

                    {/* Sidebar: contents + newsletter */}
                    <aside className="lg:col-span-4">
                        <div className="space-y-5 lg:sticky lg:top-28">
                            {headings.length > 1 && (
                                <nav aria-label="Table of contents" className={`hidden rounded-3xl p-4 lg:block ${glass}`}>
                                    <p className="mb-2 flex items-center gap-2 px-3 pt-1 text-sm font-semibold">
                                        <List className="h-4 w-4" aria-hidden />
                                        In this article
                                    </p>
                                    <TocList headings={headings} activeId={activeId} onJump={jumpTo} />
                                    <div className="mx-3 mt-4 border-t border-slate-200/80 pt-3">
                                        <div className="flex items-center justify-between text-xs text-slate-500">
                                            <span>{Math.round(progress)}% read</span>
                                            <span>{post.readTime} min</span>
                                        </div>
                                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-900/10">
                                            <div className="h-full rounded-full bg-brand-600" style={{ width: `${progress}%` }} />
                                        </div>
                                    </div>
                                </nav>
                            )}

                            <div className={`rounded-3xl p-6 ${glass}`}>
                                <h3 className="text-base font-semibold leading-snug tracking-tight">Property insight, delivered monthly</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    Market trends and buying guides, straight to your inbox.
                                </p>
                                <form
                                    onSubmit={async (e) => {
                                        e.preventDefault();
                                        setSubStatus('loading');
                                        try {
                                            // await submitLead('newsletter', { email: subEmail.trim(), hp: subTrap });
                                            await submitLead('newsletter', { email: subEmail.trim() });
                                            setSubStatus('done');
                                            setSubEmail('');
                                        } catch (err) {
                                            setSubError(err instanceof LeadSubmitError ? err.message : 'Something went wrong. Please try again.');
                                            setSubStatus('error');
                                        }
                                    }}
                                    className="relative mt-5 space-y-3"
                                >
                                    <Honeypot value={subTrap} onChange={setSubTrap} />
                                    <label htmlFor="blog-sub-email" className="sr-only">
                                        Email address
                                    </label>
                                    <input
                                        id="blog-sub-email"
                                        type="email"
                                        required
                                        value={subEmail}
                                        onChange={(e) => {
                                            setSubEmail(e.target.value);
                                            if (subStatus !== 'idle') setSubStatus('idle');
                                        }}
                                        placeholder="Your email address"
                                        className={`w-full rounded-full bg-white/80 px-5 py-3 text-sm placeholder:text-slate-500 ${glass} ${focus}`}
                                    />
                                    <button
                                        type="submit"
                                        disabled={subStatus === 'loading'}
                                        className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700 disabled:opacity-60 ${focus}`}
                                    >
                                        {subStatus === 'loading' ? 'Subscribing…' : 'Subscribe'} <ArrowRight className="h-4 w-4" aria-hidden />
                                    </button>
                                    {subStatus === 'done' && (
                                        <p role="status" className="text-sm text-teal-800">
                                            You are subscribed. Your first issue arrives next month.
                                        </p>
                                    )}
                                    {subStatus === 'error' && (
                                        <p role="alert" className="text-sm text-red-700">
                                            {subError}
                                        </p>
                                    )}
                                </form>
                            </div>
                        </div>
                    </aside>
                </div>
            </section>

            {/* Keep reading */}
            {related.length > 0 && (
                <section className="container-mx pb-24">
                    <div className="mb-8 flex items-end justify-between gap-4">
                        <h2 className="text-lg font-semibold tracking-tight md:text-xl">Keep reading</h2>
                        <Link href="/blogs" className={`group inline-flex items-center gap-2 rounded-md text-sm font-semibold hover:text-brand-600 ${focus}`}>
                            View all articles
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        {related.map((p) => (
                            <RelatedCard key={p.id} p={p} />
                        ))}
                    </div>
                </section>
            )}

            {/* Back to top */}
            <button
                type="button"
                onClick={backToTop}
                aria-label="Back to top"
                tabIndex={progress > 8 ? 0 : -1}
                className={`fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full text-slate-800 transition duration-300 hover:bg-white ${glass} ${focus} ${progress > 8 ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
                    }`}
            >
                <ArrowUp className="h-4 w-4" aria-hidden />
            </button>
        </article>
    );
}