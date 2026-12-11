'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    Calendar,
    Check,
    ChevronRight,
    Clock,
    Facebook,
    Link2,
    Linkedin,
    Mail,
    MapPin,
    Phone,
    Twitter,
} from 'lucide-react';

// ⚠️ Adjust these paths to match your project
import { posts as allPosts, type Block } from '@/data/posts';
import { PostCover } from '@/components/blog/PostArt';
import { LeadSubmitError, submitLead } from '@/lib/leads/client';
import { Honeypot } from '@/components/layout/Honeypot';

const DEFAULT_AUTHOR = {
    name: 'Editorial Team',
    role: 'Real Estate Insights',
    avatar:
        'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=200',
};

const CONTACT = {
    email: 'enquiries@onemillionsqft.com',
    phone: '+91 8925343397',
    phoneHref: 'tel:+918925343397',
    location: 'Bengaluru | Chennai',
};

const slugify = (s: string) =>
    s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

/* ------------------------------------------------------------------ */
/* Block renderer                                                      */
/* ------------------------------------------------------------------ */
function renderBlock(b: Block, i: number) {
    switch (b.type) {
        case 'p':
            return (
                <p key={i} className="text-[1.05rem] leading-[1.85] text-neutral-700">
                    {b.text}
                </p>
            );
        case 'h2':
            return (
                <h2
                    key={i}
                    id={slugify(b.text)}
                    className="scroll-mt-24 pt-6 text-2xl font-bold leading-tight tracking-tight text-neutral-900 md:text-[1.75rem]"
                >
                    {b.text}
                </h2>
            );
        case 'quote':
            return (
                <blockquote key={i} className="my-8 rounded-2xl border border-brand-100 bg-brand-50 p-7">
                    <p className="text-xl font-semibold leading-snug text-brand-900">“{b.text}”</p>
                    {b.cite && <footer className="mt-3 text-sm font-medium text-brand-700">— {b.cite}</footer>}
                </blockquote>
            );
        case 'image':
            return (
                <figure key={i} className="my-8">
                    <img src={b.src} alt={b.caption} loading="lazy" className="aspect-[16/9] w-full rounded-2xl object-cover" />
                    <figcaption className="mt-3 text-center text-sm text-neutral-500">{b.caption}</figcaption>
                </figure>
            );
        case 'list':
            return (
                <ol key={i} className="my-2 space-y-3">
                    {b.items.map((it, n) => {
                        // Split "Lead-in: rest" or "Lead-in. rest" so the lead-in can be emphasised
                        const m = it.match(/^([\s\S]{3,70}?[:.])\s+([\s\S]*)$/);
                        return (
                            <li
                                key={it}
                                className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
                            >
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-sm font-bold text-brand-600 ring-1 ring-inset ring-brand-100">
                                    {n + 1}
                                </span>
                                <p className="text-[1.02rem] leading-relaxed text-neutral-700">
                                    {m ? (
                                        <>
                                            <strong className="font-semibold text-neutral-900">{m[1]}</strong> {m[2]}
                                        </>
                                    ) : (
                                        it
                                    )}
                                </p>
                            </li>
                        );
                    })}
                </ol>
            );
        case 'cta':
            return (
                <div key={i} className="relative my-10 overflow-hidden rounded-3xl bg-brand-600 p-7 text-white sm:p-10">
                    <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-white/10" />
                    <div className="absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-white/10" />
                    <div className="relative">
                        <h2 className="text-2xl font-bold leading-tight md:text-3xl">{b.title}</h2>
                        <p className="mt-3 max-w-2xl leading-relaxed text-white/85">{b.text}</p>
                        {b.closing && <p className="mt-3 font-semibold">{b.closing}</p>}

                        <div className="mt-7 flex flex-wrap gap-3">
                            <a
                                href={`mailto:${CONTACT.email}`}
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
                            >
                                <Mail className="h-4 w-4" /> {CONTACT.email}
                            </a>
                            <a
                                href={CONTACT.phoneHref}
                                className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold transition-colors hover:bg-white/10"
                            >
                                <Phone className="h-4 w-4" /> {CONTACT.phone}
                            </a>
                            <span className="inline-flex items-center gap-2 px-2 py-3 text-sm text-white/85">
                                <MapPin className="h-4 w-4" /> {CONTACT.location}
                            </span>
                        </div>
                    </div>
                </div>
            );
        default:
            return null;
    }
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function BlogDetailPage() {
    const params = useParams<{ slug: string | string[] }>();
    const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;
    const [progress, setProgress] = useState(0);
    const [copied, setCopied] = useState(false);
    const [shareUrl, setShareUrl] = useState('');
    const [subEmail, setSubEmail] = useState('');
    const [subTrap, setSubTrap] = useState('');
    const [subStatus, setSubStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
    const [subError, setSubError] = useState('');

    const raw = useMemo(() => allPosts.find((p) => p.slug === slug), [slug]);
    const related = useMemo(() => allPosts.filter((p) => p.slug !== slug).slice(0, 3), [slug]);

    const post = useMemo(() => {
        if (!raw) return undefined;
        return {
            ...raw,
            author: raw.author ?? DEFAULT_AUTHOR,
            tags: raw.tags ?? [raw.category],
            takeaways: raw.takeaways ?? [],
            body: raw.body ?? ([{ type: 'p', text: raw.excerpt }] as Block[]),
        };
    }, [raw]);

    const toc = useMemo(
        () =>
            (post?.body ?? [])
                .filter((b): b is Extract<Block, { type: 'h2' }> => b.type === 'h2')
                .map((b) => ({ text: b.text, id: slugify(b.text) })),
        [post],
    );

    useEffect(() => {
        window.scrollTo({ top: 0 });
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
            <section className="min-h-screen bg-white py-32">
                <div className="container-x text-center">
                    <h1 className="text-3xl font-bold text-neutral-900">Article not found</h1>
                    <p className="mt-3 text-neutral-600">The article you are looking for may have moved.</p>
                    <Link
                        href="/blogs"
                        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to blog
                    </Link>
                </div>
            </section>
        );
    }

    const shareLinks = [
        { Icon: Facebook, label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}` },
        { Icon: Twitter, label: 'Twitter', href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}` },
        { Icon: Linkedin, label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}` },
    ];
    const shareBtn =
        'flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 transition-colors hover:border-brand-600 hover:bg-brand-600 hover:text-white';

    return (
        <article className="bg-white text-neutral-900">
            {/* Reading progress */}
            <div className="fixed left-0 top-0 z-50 h-1 w-full bg-transparent">
                <div className="h-full bg-brand-600 transition-[width] duration-150 ease-out" style={{ width: `${progress}%` }} />
            </div>

            {/* ===================== HERO · 100vh ===================== */}
            <header className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-brand-900 text-white">
                <div className="absolute inset-0 -z-10">
                    {/* <PostCover post={post} className="h-full w-full" /> */}
                    <div className="absolute inset-0 bg-gradient-to-r from-brand-900 via-brand-900/85 to-brand-900/25" />
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-brand-900 to-transparent" />
                </div>

                <div className="container-x flex flex-1 flex-col">
                    <div className="flex flex-1 flex-col justify-between py-28 md:pb-14">
                        {/* Breadcrumb */}
                        <nav className="flex items-center gap-2 text-sm text-white/70">
                            <Link href="/blogs" className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 backdrop-blur transition-colors hover:bg-white hover:text-brand-700">
                                <ArrowLeft className="h-3.5 w-3.5" /> Blog
                            </Link>
                            <ChevronRight className="h-4 w-4" />
                            <span>{post.category}</span>
                        </nav>

                        <div className="container-x">
                            <div className="flex flex-wrap items-center gap-3 text-sm">
                                <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold text-brand-700">
                                    {post.category}
                                </span>
                                <span className="flex items-center gap-1.5 text-white/75">
                                    <Calendar className="h-4 w-4" /> {post.date}
                                </span>
                                <span className="flex items-center gap-1.5 text-white/75">
                                    <Clock className="h-4 w-4" /> {post.readTime} min read
                                </span>
                            </div>

                            <h1 className="mt-5 text-3xl font-sans font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl">
                                {post.title}
                            </h1>
                            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg">
                                {post.excerpt}
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-6">
                                <div className="flex items-center gap-3">
                                    <img src={post.author.avatar} alt={post.author.name} className="h-11 w-11 rounded-full object-cover ring-2 ring-white/40" />
                                    <div>
                                        <p className="text-sm font-semibold">{post.author.name}</p>
                                        <p className="text-xs text-white/65">{post.author.role}</p>
                                    </div>
                                </div>
                                <a
                                    href="#article"
                                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold transition-colors hover:bg-brand-400"
                                >
                                    Start reading <ArrowDown className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* ===================== BODY ===================== */}
            <section id="article" className="py-12 md:py-20">
                <div className="container-x">
                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
                        {/* Article */}
                        <div className="lg:col-span-8">
                            {post.takeaways.length > 0 && (
                                <aside className="mb-10 rounded-3xl border border-brand-100 bg-brand-50 p-6 md:p-8">
                                    <h2 className="text-sm font-bold uppercase tracking-wider text-brand-700">
                                        Key takeaways
                                    </h2>
                                    <ul className="mt-4 space-y-3">
                                        {post.takeaways.map((t) => (
                                            <li key={t} className="flex gap-3 text-[15px] leading-relaxed text-neutral-800">
                                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                                                    <Check className="h-3 w-3" />
                                                </span>
                                                <span>{t}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </aside>
                            )}

                            <div className="space-y-6">{post.body.map((b, i) => renderBlock(b, i))}</div>

                            {/* Tags + share */}
                            <div className="mt-12 flex flex-col gap-5 border-t border-neutral-200 pt-8 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex flex-wrap gap-2">
                                    {post.tags.map((t) => (
                                        <span key={t} className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
                                            #{t}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex items-center gap-2">
                                    {shareLinks.map(({ Icon, href, label }) => (
                                        <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`Share on ${label}`} className={shareBtn}>
                                            <Icon className="h-4 w-4" />
                                        </a>
                                    ))}
                                    <button onClick={copyLink} aria-label="Copy link" className={shareBtn}>
                                        {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <aside className="lg:col-span-4">
                            <div className="space-y-6 lg:sticky lg:top-24">
                                {toc.length >= 3 && (
                                    <nav className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
                                        <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-900">On this page</h3>
                                        <ul className="mt-4 space-y-1 border-l border-neutral-200">
                                            {toc.map((t) => (
                                                <li key={t.id}>
                                                    <a
                                                        href={`#${t.id}`}
                                                        className="-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm text-neutral-600 transition-colors hover:border-brand-600 hover:text-brand-600"
                                                    >
                                                        {t.text}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </nav>
                                )}

                                {/* Newsletter */}
                                <div className="rounded-3xl bg-brand-600 p-6 text-white">
                                    <h3 className="text-xl font-bold leading-snug">Property insight, delivered monthly</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-white/85">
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
                                                setSubError(
                                                    err instanceof LeadSubmitError
                                                        ? err.message
                                                        : 'Something went wrong. Please try again.',
                                                );
                                                setSubStatus('error');
                                            }
                                        }}
                                        className="relative mt-5 space-y-3"
                                    >
                                        <Honeypot value={subTrap} onChange={setSubTrap} />
                                        <input
                                            type="email"
                                            required
                                            value={subEmail}
                                            onChange={(e) => {
                                                setSubEmail(e.target.value);
                                                if (subStatus !== 'idle') setSubStatus('idle');
                                            }}
                                            placeholder="Your email address"
                                            className="w-full rounded-xl border-0 bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-white/60"
                                        />
                                        <button
                                            type="submit"
                                            disabled={subStatus === 'loading'}
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-black disabled:opacity-60"
                                        >
                                            {subStatus === 'loading' ? 'Subscribing…' : 'Subscribe'}
                                            <ArrowRight className="h-4 w-4" />
                                        </button>
                                        {subStatus === 'done' && <p role="status" className="text-sm font-medium">Thanks! You are subscribed.</p>}
                                        {subStatus === 'error' && <p role="alert" className="text-sm font-medium text-red-100">{subError}</p>}
                                    </form>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </section>

            {/* ===================== KEEP READING ===================== */}
            <section className="bg-neutral-50 py-14 md:py-20">
                <div className="container-x">
                    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <div>
                            <span className="text-sm font-semibold uppercase tracking-wider text-brand-600">Keep reading</span>
                            <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">You might also like</h2>
                        </div>
                        <Link href="/blogs" className="group inline-flex w-fit items-center gap-2 text-sm font-semibold text-brand-600">
                            View all articles
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                        {related.map((p) => (
                            <Link
                                key={p.id}
                                href={`/blog/${p.slug}`}
                                className="group overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-600/10"
                            >
                                <div className="relative aspect-[16/9] overflow-hidden">
                                    <PostCover post={p} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105" />
                                </div>
                                <div className="p-6">
                                    <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-100">
                                        {p.category}
                                    </span>
                                    <h3 className="mt-3 text-lg font-bold leading-snug transition-colors group-hover:text-brand-600">
                                        {p.title}
                                    </h3>
                                    <p className="mt-3 text-xs text-neutral-500">
                                        {p.date} · {p.readTime} min read
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </article>
    );
}