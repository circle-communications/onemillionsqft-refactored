'use client';

import { useEffect, useState } from 'react';
import { Quote, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

const TESTIMONIALS = [
    {
        name: 'Rajesh Kumar',
        role: 'Software Engineer, Bengaluru',
        text: 'Found my dream 3BHK in Whitefield within a week. The filters and search made it incredibly easy to narrow down options.',
    },
    {
        name: 'Priya Venkatesh',
        role: 'Doctor, Chennai',
        text: 'Booked a 3BHK at Malles Ahaana in Pallikaranai through OneMillionSqFt. The RERA details and project information were spot on and the process was transparent.',
    },
    {
        name: 'Arun Reddy',
        role: 'Business Owner, Bengaluru',
        text: 'The best property portal for South India. I found a penthouse in Koramangala that matched all my requirements perfectly.',
    },
];

const DURATION = 7000;
const TICK = 50;

const mark = 'pointer-events-none absolute h-4 w-4 border-neutral-400/80';

const ctrlBtn =
    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/70 bg-white/50 text-neutral-600 shadow-sm backdrop-blur-md transition-colors hover:border-brand-500 hover:bg-white/80 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500';

export function TestimonialSection() {
    const [active, setActive] = useState(0);
    const [progress, setProgress] = useState(0);
    const [userPaused, setUserPaused] = useState(false);
    const [hovering, setHovering] = useState(false);
    const [reduced, setReduced] = useState(false);

    const total = TESTIMONIALS.length;
    const paused = userPaused || hovering || reduced;

    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        setReduced(mq.matches);
        const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);

    useEffect(() => {
        if (paused) return;
        const id = setInterval(() => setProgress((p) => p + (TICK / DURATION) * 100), TICK);
        return () => clearInterval(id);
    }, [paused]);

    useEffect(() => {
        if (progress >= 100) {
            setActive((a) => (a + 1) % total);
            setProgress(0);
        }
    }, [progress, total]);

    const select = (i: number) => {
        setActive((i + total) % total);
        setProgress(0);
    };

    const pad = (n: number) => String(n).padStart(2, '0');

    return (
        <section className="relative overflow-hidden bg-gradient-to-br from-neutral-50 via-white to-neutral-100 py-20">
            {/* Grid lines background (the glass card blurs these) */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, rgba(115,115,115,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(115,115,115,0.12) 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                    WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 50% 50%, #000 30%, transparent 100%)',
                    maskImage: 'radial-gradient(ellipse 75% 65% at 50% 50%, #000 30%, transparent 100%)',
                }}
            />

            <div className="container-x relative">
                <div className="mb-8 text-center">
                    <span className="mb-5 inline-flex items-center gap-3 text-sm font-medium text-brand-600">
                        <span aria-hidden="true" className="h-px w-8 bg-brand-500/50" />
                        Testimonials
                        <span aria-hidden="true" className="h-px w-8 bg-brand-500/50" />
                    </span>
                    <h2 className="font-serif text-2xl font-bold tracking-tight text-neutral-900 md:text-3xl">
                        What Our Partners Say
                    </h2>
                    <p className="mx-auto mt-4 max-w-xl text-neutral-600">
                        Market trends, buying guides, and expert perspectives to help you make informed real estate
                        decisions.
                    </p>
                </div>

                <div
                    role="region"
                    aria-roledescription="carousel"
                    aria-label="Client testimonials"
                    className="relative mx-auto max-w-3xl overflow-hidden rounded-2xl border border-white/80 bg-white/25 p-8 text-center shadow-[0_8px_32px_rgba(31,38,135,0.15),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(255,255,255,0.35)] backdrop-blur-2xl backdrop-saturate-150 md:p-8"
                    onMouseEnter={() => setHovering(true)}
                    onMouseLeave={() => setHovering(false)}
                    onFocus={() => setHovering(true)}
                    onBlur={() => setHovering(false)}
                >
                    <style>{`
                        @keyframes glass-shine {
                            0%   { transform: translateX(-150%) skewX(-20deg); }
                            55%, 100% { transform: translateX(350%) skewX(-20deg); }
                        }
                    `}</style>

                    {/* Glossy diagonal reflection */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-white/70 via-white/10 to-transparent"
                    />
                    {/* Soft glow at the top edge */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
                    />
                    {/* Moving shine sweep */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/70 to-transparent motion-reduce:hidden"
                        style={{ animation: 'glass-shine 5s ease-in-out infinite' }}
                    />

                    <span className={`${mark} left-3 top-3 border-l-2 border-t-2`} />
                    <span className={`${mark} right-3 top-3 border-r-2 border-t-2`} />
                    <span className={`${mark} bottom-3 left-3 border-b-2 border-l-2`} />
                    <span className={`${mark} bottom-3 right-3 border-b-2 border-r-2`} />

                    <Quote className="relative mx-auto mb-6 h-9 w-9 text-brand-500" aria-hidden />

                    <div className="relative grid">
                        {TESTIMONIALS.map((t, i) => {
                            const isActive = i === active;
                            return (
                                <blockquote
                                    key={t.name}
                                    role="group"
                                    aria-roledescription="slide"
                                    aria-label={`${i + 1} of ${total}`}
                                    aria-hidden={!isActive}
                                    className={`col-start-1 row-start-1 flex flex-col items-center transition-all duration-500 motion-reduce:transition-none ${isActive
                                        ? 'translate-y-0 opacity-100'
                                        : 'pointer-events-none translate-y-3 opacity-0'
                                        }`}
                                >
                                    <p className="font-serif text-lg leading-snug text-neutral-900 md:text-xl">{t.text}</p>

                                    <footer className="mt-8 flex flex-col items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 font-semibold text-white ring-4 ring-white/60">
                                            {t.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-semibold text-neutral-900">{t.name}</div>
                                            <div className="text-sm text-neutral-600">{t.role}</div>
                                        </div>
                                    </footer>
                                </blockquote>
                            );
                        })}
                    </div>

                    {/* Controls + dimension-line progress */}
                    <div className="relative mt-10 flex items-center justify-center gap-3 md:gap-4">
                        <button onClick={() => select(active - 1)} className={ctrlBtn} aria-label="Previous testimonial">
                            <ChevronLeft className="h-4 w-4" />
                        </button>

                        <div className="flex flex-1 items-center" aria-hidden>
                            <span className="h-3 w-0.5 bg-neutral-400" />
                            <div className="h-0.5 flex-1 bg-neutral-300/70">
                                <div className="h-full bg-brand-500" style={{ width: `${Math.min(progress, 100)}%` }} />
                            </div>
                            <span className="h-3 w-0.5 bg-neutral-400" />
                        </div>

                        <span className="text-sm tabular-nums text-neutral-600">
                            {pad(active + 1)} / {pad(total)}
                        </span>

                        <button onClick={() => select(active + 1)} className={ctrlBtn} aria-label="Next testimonial">
                            <ChevronRight className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => setUserPaused((p) => !p)}
                            className={ctrlBtn}
                            aria-label={userPaused ? 'Play testimonials' : 'Pause testimonials'}
                        >
                            {userPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}