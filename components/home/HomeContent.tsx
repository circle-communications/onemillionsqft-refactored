'use client';

import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import {
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  Bed,
  Building,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Construction,
  Home as HomeIcon,
  Key,
  LandPlot,
  MapPin,
  Phone,
  ShieldCheck,
  TrendingUp,
  Warehouse,
  type LucideIcon,
  Building2,
  BadgeCheck,
  Handshake,
  CirclePercent,
  Pause,
  Play,
  Crown,
  Headset,
} from 'lucide-react';
import Image from "next/image";

import { SearchBar } from '@/components/home/SearchBar';
import { PropertySmallCard } from '@/components/property/cards/PropertySmallCard';
import { PropertyCardHorizontal } from '@/components/property/cards/PropertyCardHorizontal';
import { PropertyCardPremium } from '@/components/property/cards/PropertyCardPremium';
import { PropertyCardNewLaunch } from '@/components/property/cards/PropertyCardNewLaunch';
import { PropertySmallCardSlider } from '@/components/home/PropertySmallCardSlider';
import { TestimonialSection } from '@/components/home/TestimonialSection';
import { WhyChooseUs } from '@/components/home/WhyChooseUs';
import { PostCta } from '@/components/home/PostCta';
import { BuilderCards } from '@/components/home/BuilderCards';
import type { ShowcaseBuilder } from '@/lib/builders/showcase';
import { posts } from '@/data/posts';
import { CATEGORIES, POSSESSION, type PossessionSlug } from '@/lib/constants/property';
import { CITIES } from '@/lib/constants/locations';
import { getPropertyPath } from '@/lib/routes';
import { PATHS, SITE } from '@/lib/site';
import {
  allPropertiesHref,
  bhkHref,
  categoryHref,
  cityHref,
  localityHref,
  possessionHref,
} from '@/lib/search/links';
import type { Property } from '@/types';
import HomeHero from './HomeHero';
import HomeSearchSection from './HomeSearchSection';
import { ChangingWord } from '@/components/home/ChangingWord';
import { PropertyAd, StickyPropertyAd } from '../property/listing/StickyPropertyAd';
import { StickyChatBot } from '../property/listing/StickyChatBot';
import { StickyExpertTab } from '../property/listing/StickyExpertTab';
import { useRef, useState } from 'react';

/* ───────────────────────────── Props ───────────────────────────── */

export interface CityRail {
  slug: string;
  name: string;
  count: number;
  properties: Property[];
}

export interface HomeContentProps {
  featured: Property[];
  exclusive: Property[];
  latest: Property[];
  cities: CityRail[];
  stats: { total: number; builders: number };
  builders: ShowcaseBuilder[];
}

/* ───────────────────────────── Static content ───────────────────────────── */

const HERO_KEYWORDS: { label: string; href: string }[] = [
  { label: 'Ready to Move', href: possessionHref('ready-to-move') },
  { label: '2 BHK Flats', href: bhkHref([2], { category: ['flat-apartment'] }) },
  { label: 'Under Construction', href: possessionHref('under-construction') },
  { label: 'Plots', href: categoryHref('residential-plot') },
  { label: 'Commercial Spaces', href: categoryHref('commercial-space') },
];

const CATEGORY_TILE: Record<(typeof CATEGORIES)[number]['slug'], { icon: LucideIcon; blurb: string }> = {
  'flat-apartment': { icon: Building, blurb: 'Premium high-rises' },
  'independent-villa': { icon: HomeIcon, blurb: 'Luxury living' },
  'residential-plot': { icon: LandPlot, blurb: 'Build your dream' },
  'commercial-space': { icon: Warehouse, blurb: 'Offices, retail & more' },
};

const STATUS_TILES: Record<
  PossessionSlug,
  { icon: LucideIcon; description: string; soft: string; softHover: string }
> = {
  'ready-to-move': {
    icon: Key,
    description: 'Completed homes you can move into right away',
    soft: 'bg-emerald-50 text-emerald-600',
    softHover: 'group-hover:bg-emerald-100',
  },
  'under-construction': {
    icon: Construction,
    description: 'Secure your unit while the project is being built',
    soft: 'bg-amber-50 text-amber-600',
    softHover: 'group-hover:bg-amber-100',
  },
  'ready-to-build': {
    icon: LandPlot,
    description: 'Developed plots ready for your custom vision',
    soft: 'bg-sky-50 text-sky-600',
    softHover: 'group-hover:bg-sky-100',
  },
};

const BHK_TILES = [
  { title: '1 BHK', description: 'Compact & efficient', href: bhkHref([1]) },
  { title: '2 BHK', description: 'Comfort family homes', href: bhkHref([2]) },
  { title: '3 BHK', description: 'Spacious family living', href: bhkHref([3]) },
  { title: '4+ BHK', description: 'Premium residences', href: bhkHref([4, 5]) },
];

const CITY_COPY: Record<string, { blurb: string; localities: { slug: string; name: string }[] }> = {
  chennai: {
    blurb: 'Premium apartments and plots across Pallikaranai, Adyar, Porur, OMR and more.',
    localities: [
      { slug: 'pallikaranai', name: 'Pallikaranai' },
      { slug: 'perumbakkam', name: 'Perumbakkam' },
      { slug: 'adyar', name: 'Adyar' },
      { slug: 'porur', name: 'Porur' },
    ],
  },
  bengaluru: {
    blurb: "Premium living in India's tech capital — from Whitefield and Sarjapur Road to Hebbal.",
    localities: [
      { slug: 'whitefield', name: 'Whitefield' },
      { slug: 'sarjapur-road', name: 'Sarjapur Road' },
      { slug: 'hebbal', name: 'Hebbal' },
    ],
  },
};

const TICKER = [
  'RERA Approved Projects',
  'Verified Properties',
  'Exclusive Property Deals',
  'Hassle-Free Site Visits',
  'Trusted Builder Partners',
];

const CREATIVES = [
  {
    id: "the-legacy",
    src: "https://res.cloudinary.com/dib2kvojz/image/upload/v1795515073/WhatsApp_Image_2026-11-24_at_2.11.15_PM_fvamas.jpg",
    alt: "The Legacy, Temple Green Township (Oragadam), 2 BHK senior living apartments",
    href: "/properties/the-legacy", // optional, set to undefined if not clickable
  },
  {
    id: "the-legacy",
    src: "https://res.cloudinary.com/dib2kvojz/image/upload/v1795515073/WhatsApp_Image_2026-11-24_at_2.11.15_PM_fvamas.jpg",
    alt: "The Legacy, Temple Green Township (Oragadam), 2 BHK senior living apartments",
    href: "/properties/the-legacy", // optional, set to undefined if not clickable
  },
  {
    id: "the-legacy",
    src: "https://res.cloudinary.com/dib2kvojz/image/upload/v1795515073/WhatsApp_Image_2026-11-24_at_2.11.15_PM_fvamas.jpg",
    alt: "The Legacy, Temple Green Township (Oragadam), 2 BHK senior living apartments",
    href: "/properties/the-legacy", // optional, set to undefined if not clickable
  },
  {
    id: "the-legacy",
    src: "https://res.cloudinary.com/dib2kvojz/image/upload/v1795515073/WhatsApp_Image_2026-11-24_at_2.11.15_PM_fvamas.jpg",
    alt: "The Legacy, Temple Green Township (Oragadam), 2 BHK senior living apartments",
    href: "/properties/the-legacy", // optional, set to undefined if not clickable
  },
  {
    id: "the-legacy",
    src: "https://res.cloudinary.com/dib2kvojz/image/upload/v1795515073/WhatsApp_Image_2026-11-24_at_2.11.15_PM_fvamas.jpg",
    alt: "The Legacy, Temple Green Township (Oragadam), 2 BHK senior living apartments",
    href: "/properties/the-legacy", // optional, set to undefined if not clickable
  },
  // add more creatives here
];

/* ───────────────────────────── Small pieces ───────────────────────────── */

function formatCount(n: number) {
  return n.toLocaleString('en-IN');
}

function SliderNav({ id, tone }: { id: string; tone: 'brand' | 'light' | 'gold' }) {
  const cls = {
    brand:
      'bg-brand-600 text-white shadow-sm transition-all duration-300 hover:brightness-105 hover:shadow-md',
    light:
      'bg-white text-brand-600 shadow-sm transition-all duration-300 hover:bg-brand-600 hover:text-white hover:shadow-md',
    gold: 'border border-amber-300/70 bg-gradient-to-br from-[#d9b66a] via-[#e6c981] to-[#c9a45c] text-amber-950 shadow-sm transition-all duration-300 hover:bg-amber-500 hover:border-amber-400 hover:brightness-105 hover:shadow-md',
  }[tone];
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={`${id}-prev flex h-10 w-10 items-center justify-center rounded-full ${cls}`} aria-label="Previous">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button type="button" className={`${id}-next flex h-10 w-10 items-center justify-center rounded-full ${cls}`} aria-label="Next">
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}

// TODO: replace with a featured/sponsored property from the DB or CMS
const FEATURED_AD: PropertyAd = {
  id: 'featured-1',
  title: 'Temple Green Township',
  // image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600',
  image: 'https://res.cloudinary.com/dib2kvojz/image/upload/v1795518627/WhatsApp_Image_2026-11-24_at_3.50.51_PM_whra8e.jpg',
  // image: 'https://res.cloudinary.com/dib2kvojz/image/upload/v1795515073/WhatsApp_Image_2026-11-24_at_2.11.15_PM_fvamas.jpg',
  location: 'Oragadam, Chennai',
  price: '₹44.5 L onwards',
  meta: '2 BHK',
  href: '/property/arun-excello-temple-green-township-oragadam',
};


/* ───────────────────────────── Page ───────────────────────────── */

export function HomeContent({ featured, exclusive, latest, cities, stats, builders }: HomeContentProps) {
  const inDemand = featured.slice(0, 6);
  const chennai = cities.find((c) => c.slug === 'chennai');
  const bengaluru = cities.find((c) => c.slug === 'bengaluru');

  const swiperRef = useRef<any>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  const syncEdges = (row: HTMLElement) => {
    const wrap = row.parentElement;
    if (!wrap) return;
    wrap.dataset.start = String(row.scrollLeft <= 4);
    wrap.dataset.end = String(row.scrollLeft + row.clientWidth >= row.scrollWidth - 4);
  };

  const TRUST_CHIPS = [
    { icon: BadgeCheck, text: "RERA Registered" },
    { icon: ShieldCheck, text: "Trusted Developers" },
    { icon: CirclePercent, text: "100% No Brokerage" },
  ];

  const statBlocks = [
    { label: 'Available Properties', value: stats.total },
    { label: `Properties from ${chennai?.name ?? 'Chennai'}`, value: chennai?.count ?? 0 },
    { label: `Properties from ${bengaluru?.name ?? 'Bengaluru'}`, value: bengaluru?.count ?? 0 },
    { label: 'Trusted Builders', value: stats.builders },
  ];

  return (
    <div>
      {/* Hero */}
      {/* <section className="relative min-h-[520px] md:min-h-[540px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://res.cloudinary.com/dib2kvojz/image/upload/v1796105121/city-skyline-background-with-modern-urban-design-soft-haze-large-copy-space-ideal-real-estate-corporate-marketing_fky78k.jpg"
            alt=""
            className="block md:hidden w-full h-full object-cover"
          />
          <img
            src="https://res.cloudinary.com/dib2kvojz/image/upload/v1796105121/city-skyline-background-with-modern-urban-design-soft-haze-large-copy-space-ideal-real-estate-corporate-marketing_fky78k.jpg"
            alt=""
            className="hidden md:block w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent" />
        </div>

        <div className="container-x relative z-10 pt-20 pb-5">
          <div className="max-w-3xl mb-6 animate-slide-up text-center">
            <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-white/90 backdrop-blur-xl text-black text-xs font-medium mb-4">
              <ShieldCheck className="h-4 w-4" />
              Explore. Discover. Own.
            </div>

            <h1 className="font-sans text-2xl sm:text-3xl md:text-3xl font-bold text-black leading-tight mb-4">
              Your Dream{" "}
              <span className="relative inline-block">
                <ChangingWord words={["Flat", "Plot", "Villa", "Space"]} />
                <svg
                  className="absolute left-0 -bottom-2 w-full h-3 pointer-events-none"
                  viewBox="0 0 200 20"
                  preserveAspectRatio="none"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 8 Q 100 12 198 6"
                    stroke="#BC1F1A"
                    strokeWidth="3"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M30 15 Q 110 18 175 13"
                    stroke="#BC1F1A"
                    strokeWidth="3"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </span>{" "}
              Awaits Here
            </h1>
            <p className="text-sm sm:text-base lg:text-base text-neutral-600/90 leading-relaxed">
              Discover RERA-registered premium flats, plots, and commercial spaces from trusted developers.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {[
                { icon: BadgeCheck, text: "RERA Registered" },
                { icon: ShieldCheck, text: "Trusted Developers" },
                { icon: CirclePercent, text: "100% No Brokerage" },
              ].map(({ icon: Icon, text }) => (
                <span
                  key={text}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/60 backdrop-blur-lg border border-white/80 px-3 py-0.5 text-[11px] sm:text-xs font-medium text-neutral-800 shadow-sm"
                >
                  <Icon className="h-5 w-5 text-[#BC1F1A] bg-[#BC1F1A]/10 p-0.5 rounded-full" />
                  {text}
                </span>
              ))}
            </div>
          </div>

          <SearchBar />

          <div className="mt-6 w-0 min-w-full">
            <div className="flex items-center gap-2">
              <span className="shrink-0 inline-flex items-center gap-1.5 text-black/80 text-xs font-semibold">
                <TrendingUp className="h-4 w-4 text-green-500" />
                Popular Searches :
              </span>

              <div
                data-start="true"
                data-end="false"
                className="group relative min-w-0 flex-1"
              >
                <button
                  type="button"
                  aria-label="Scroll left"
                  onClick={(e) =>
                    e.currentTarget.parentElement
                      ?.querySelector<HTMLElement>("[data-scroll-row]")
                      ?.scrollBy({ left: -240, behavior: "smooth" })
                  }
                  className="absolute left-0 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-black shadow-md backdrop-blur-lg transition-all duration-200 hover:scale-110 hover:bg-white active:scale-95 group-data-[start=true]:pointer-events-none group-data-[start=true]:opacity-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div
                  data-scroll-row
                  ref={(el) => {
                    if (el) syncEdges(el);
                  }}
                  onScroll={(e) => syncEdges(e.currentTarget)}
                  className="flex flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap scroll-smooth snap-x snap-proximity px-9 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,transparent,black_2.25rem,black_calc(100%-2.25rem),transparent)]"
                >
                  {HERO_KEYWORDS.map(({ label, href }) => (
                    <Link
                      key={label}
                      href={href}
                      className="group/chip shrink-0 snap-start inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3.5 rounded-md bg-black/40 backdrop-blur-lg border border-white/10 text-xs text-white font-medium transition-all duration-300 hover:bg-black/60 hover:border-white hover:shadow-lg"
                    >
                      {label}
                      <ChevronRight className="h-3.5 w-3.5 text-white/60 transition-transform duration-300 group-hover/chip:translate-x-0.5 group-hover/chip:text-white" />
                    </Link>
                  ))}
                </div>

                <button
                  type="button"
                  aria-label="Scroll right"
                  onClick={(e) =>
                    e.currentTarget.parentElement
                      ?.querySelector<HTMLElement>("[data-scroll-row]")
                      ?.scrollBy({ left: 240, behavior: "smooth" })
                  }
                  className="absolute right-0 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-black shadow-md backdrop-blur-lg transition-all duration-200 hover:scale-110 hover:bg-white active:scale-95 group-data-[end=true]:pointer-events-none group-data-[end=true]:opacity-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10 pt-3 w-max max-w-[95%]">
          <div className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-1.5 rounded-2xl rounded-bl-none rounded-br-none bg-black/40 backdrop-blur-lg text-white/70 text-xs sm:text-sm border border-white/10 shadow-lg whitespace-nowrap">
            <span className="text-white/70">✦</span>
            <span>
              Do you Own a Property?{' '}
              <Link
                href={PATHS.postProperty}
                className="underline underline-offset-2 decoration-white/80 text-white hover:text-white/80 transition-colors"
              >
                Post for FREE
              </Link>
            </span>
            <span className="text-white/70">›</span>
          </div>
        </div>
      </section> */}

      <>
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <img
              // src="https://res.cloudinary.com/dib2kvojz/image/upload/v1796105121/city-skyline-background-with-modern-urban-design-soft-haze-large-copy-space-ideal-real-estate-corporate-marketing_fky78k.jpg"
              // src="https://res.cloudinary.com/dib2kvojz/image/upload/v1796372279/cityscape-sunrise-green-field-hazy-morning-urban-development-brochure_n2oapm.jpg"
              src="https://res.cloudinary.com/dib2kvojz/image/upload/v1796106466/white-paper-background_tjmhtb.jpg"
              // src="https://res.cloudinary.com/dib2kvojz/image/upload/v1796106465/427698381_385e2491-0da1-49d4-91c3-0252aa8308d5_jnfpuu.jpg"
              alt=""
              className="h-full w-full object-cover object-center md:object-center"
            />
          </div>

          {/* bottom padding clears the top half of the search dock */}
          <div className="container-x relative z-10 pt-40 pb-48 md:pb-36">
            <div className="mx-auto max-w-3xl animate-slide-up text-center">
              <h1 className="mb-4 font-sans text-2xl font-bold leading-tight text-black sm:text-3xl md:text-3xl">
                Your Dream{" "}
                <span className="relative inline-block">
                  <ChangingWord words={["Flat", "Plot", "Villa", "Space"]} />
                </span>{" "}
                Awaits Here
              </h1>
              <p className="text-sm leading-relaxed text-neutral-600/90 sm:text-base lg:text-base">
                Discover RERA-registered premium flats, plots, and commercial spaces from trusted developers.
              </p>

              {/* <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {[
                  { icon: BadgeCheck, text: "RERA Registered" },
                  { icon: ShieldCheck, text: "Trusted Developers" },
                  { icon: CirclePercent, text: "100% No Brokerage" },
                ].map(({ icon: Icon, text }) => (
                  <span
                    key={text}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/60 px-3 py-0.5 text-[11px] font-medium text-neutral-800 shadow-sm backdrop-blur-lg sm:text-xs"
                  >
                    <Icon className="h-5 w-5 rounded-full bg-[#BC1F1A]/10 p-0.5 text-[#BC1F1A]" />
                    {text}
                  </span>
                ))}
              </div> */}

              <div className="mt-5 w-full min-w-0 max-w-full overflow-hidden">
                <style>{`
    @keyframes badge-marquee {
      from { transform: translateX(0); }
      to { transform: translateX(-50%); }
    }
  `}</style>

                <div className="flex w-max animate-[badge-marquee_30s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:[animation-play-state:paused]">
                  {Array.from({ length: 4 }, (_, copy) => (
                    <div key={copy} aria-hidden={copy > 0} className="flex shrink-0 gap-2 pr-2">
                      {[
                        { icon: BadgeCheck, text: "RERA Registered" },
                        { icon: ShieldCheck, text: "Trusted Developers" },
                        { icon: CirclePercent, text: "100% No Brokerage" },
                        { icon: Headset, text: "Dedicated Assistance" },
                      ].map(({ icon: Icon, text }) => (
                        <span
                          key={text}
                          className="inline-flex h-8 w-[155px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/80 bg-white/60 px-3 text-[11px] font-medium text-neutral-800 shadow-sm backdrop-blur-lg sm:w-[175px] sm:text-xs"
                        >
                          <Icon className="h-5 w-5 shrink-0 rounded-full bg-[#BC1F1A]/10 p-0.5 text-[#BC1F1A]" />
                          <span className="whitespace-nowrap">{text}</span>
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Zero-height anchor on the hero's bottom edge; the dock is centred on it, so exactly half overlaps the hero */}
        <div className="relative z-30 h-0">
          <div className="container-x absolute inset-x-0 top-0 -translate-y-1/2">
            <SearchBar postHref={PATHS.postProperty} enquireHref={PATHS.contact}>
              <div className="flex w-0 min-w-full items-center justify-center gap-2">
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold">
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  Popular Searches :
                </span>

                <div data-start="true" data-end="false" className="group relative min-w-0 max-w-full">
                  {/* <button
                    type="button"
                    aria-label="Scroll left"
                    onClick={(e) =>
                      e.currentTarget.parentElement
                        ?.querySelector<HTMLElement>("[data-scroll-row]")
                        ?.scrollBy({ left: -240, behavior: "smooth" })
                    }
                    className="absolute left-0 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-md transition-all duration-200 hover:scale-110 active:scale-95 group-data-[start=true]:pointer-events-none group-data-[start=true]:opacity-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button> */}

                  <div
                    data-scroll-row
                    ref={(el) => {
                      if (el) syncEdges(el);
                    }}
                    onScroll={(e) => syncEdges(e.currentTarget)}
                    className="flex snap-x snap-proximity flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap scroll-smooth px-9 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*:first-child]:ml-auto [&>*:last-child]:mr-auto [mask-image:linear-gradient(to_right,transparent,black_2.25rem,black_calc(100%-2.25rem),transparent)]"
                  >
                    {HERO_KEYWORDS.map(({ label, href }) => (
                      <Link
                        key={label}
                        href={href}
                        className="shrink-0 snap-start rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-neutral-700 transition hover:bg-brand-600 hover:text-white"
                      >
                        {label} ›
                      </Link>
                    ))}
                  </div>

                  <button
                    type="button"
                    aria-label="Scroll right"
                    onClick={(e) =>
                      e.currentTarget.parentElement
                        ?.querySelector<HTMLElement>("[data-scroll-row]")
                        ?.scrollBy({ left: 240, behavior: "smooth" })
                    }
                    className="absolute right-0 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white/20 backdrop-blur-sm text-neutral-700 shadow-md transition-all duration-200 hover:scale-110 active:scale-95 group-data-[end=true]:pointer-events-none group-data-[end=true]:opacity-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </SearchBar>
          </div>
        </div>

        <section aria-label="Highlights" className="relative hidden overflow-hidden border-y border-neutral-200 bg-gradient-to-b from-brand-500 to-brand-700 py-3 sm:block">
          <style>{`
          @keyframes tickerSlide { from { transform: translateX(0); } to { transform: translateX(-50%); } }
          .ticker-track { animation: tickerSlide 40s linear infinite; }
          .ticker-mask {
            -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
                    mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
          }
          @media (prefers-reduced-motion: reduce) { .ticker-track { animation: none; } }
        `}</style>
          <div className="ticker-mask overflow-hidden">
            <div className="ticker-track flex w-max items-center">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
                  {TICKER.map((text) => (
                    <span
                      key={text}
                      className="flex items-center gap-4 px-6 text-xs md:text-xs font-semibold uppercase tracking-[0.2em] text-white"
                    >
                      {text}
                      <Asterisk className="text-amber-300" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* reserves the dock's lower half so the next section doesn't slide under it */}
        <div aria-hidden="true" className="h-48 md:h-28" />
      </>

      {/* <HomeHero postPropertyHref={PATHS.postProperty} />
      <HomeSearchSection keywords={HERO_KEYWORDS}>
        <SearchBar />
      </HomeSearchSection> */}

      {/* Stats */}
      {/* <section className="bg-brand-600">
        <div className="container-x">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {statBlocks.map((s) => (
              <div key={s.label} className="text-center py-3 md:py-4 px-3 md:px-4 border border-white/20">
                <div className="text-2xl font-bold text-white">{formatCount(s.value)}+</div>
                <div className="text-xs md:text-sm text-white/80 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* Ticker */}
      {/* <section aria-label="Highlights" className="relative overflow-hidden border-y border-neutral-200 bg-white py-4">
        <style>{`
          @keyframes tickerSlide { from { transform: translateX(0); } to { transform: translateX(-50%); } }
          .ticker-track { animation: tickerSlide 40s linear infinite; }
          .ticker-mask {
            -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
                    mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
          }
          @media (prefers-reduced-motion: reduce) { .ticker-track { animation: none; } }
        `}</style>
        <div className="ticker-mask overflow-hidden">
          <div className="ticker-track flex w-max items-center">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
                {TICKER.map((text) => (
                  <span
                    key={text}
                    className="flex items-center gap-4 px-6 text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-brand-500"
                  >
                    {text}
                    <Asterisk className="text-amber-400" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section> */}
      {/* <section aria-label="Highlights" className="relative overflow-hidden border-y border-neutral-200 bg-brand-600 py-4">
        <style>{`
          @keyframes tickerSlide { from { transform: translateX(0); } to { transform: translateX(-50%); } }
          .ticker-track { animation: tickerSlide 40s linear infinite; }
          .ticker-mask {
            -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
                    mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
          }
          @media (prefers-reduced-motion: reduce) { .ticker-track { animation: none; } }
        `}</style>
        <div className="ticker-mask overflow-hidden">
          <div className="ticker-track flex w-max items-center">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
                {TICKER.map((text) => (
                  <span
                    key={text}
                    className="flex items-center gap-4 px-6 text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-white"
                  >
                    {text}
                    <Asterisk className="text-amber-300" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* {CREATIVES.length > 0 && (
        <section className="py-10 bg-white">
          <div className="container-x">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="text-brand-500 font-semibold text-sm uppercase tracking-wider">Spotlight</span>
                <h2 className="font-serif text-2xl md:text-2xl font-bold text-neutral-900 mt-2">Featured Launches</h2>
              </div>
              <SliderNav id="creatives" tone="light" />
            </div>

            <div className="relative">
              <Swiper
                modules={[Navigation, Autoplay]}
                spaceBetween={20}
                slidesPerView={1.15}
                navigation={{ prevEl: ".creatives-prev", nextEl: ".creatives-next" }}
                autoplay={{ delay: 5000, disableOnInteraction: false }}
                loop={CREATIVES.length > 4}
                breakpoints={{
                  640: { slidesPerView: 2 },
                  1024: { slidesPerView: 3 },
                  1280: { slidesPerView: 4 },
                }}
                className="!pb-12"
              >
                {CREATIVES.map(({ id, src, alt, href }) => {
                  const card = (
                    <div className="group relative aspect-square overflow-hidden rounded-xl shadow-md bg-neutral-200">
                      <Image
                        src={src}
                        alt={alt}
                        fill
                        sizes="(min-width:1280px) 25vw, (min-width:1024px) 33vw, (min-width:640px) 50vw, 90vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  );
                  return (
                    <SwiperSlide key={id}>
                      {href ? <Link href={href}>{card}</Link> : card}
                    </SwiperSlide>
                  );
                })}
              </Swiper>
            </div>
          </div>
        </section>
      )} */}


      {/* Featured */}
      {/* {featured.length > 0 && (
        <section className="relative pt-10 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-brand-50/50 via-white to-white pointer-events-none" />
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-amber-100/30 blur-3xl rounded-full pointer-events-none" />
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-brand-200/30 blur-3xl rounded-full pointer-events-none" />

          <div className="container-x relative">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="text-brand-500 font-semibold text-sm uppercase">Handpicked for you</span>
                <h2 className="font-serif text-2xl md:text-2xl font-bold text-neutral-900 mt-1">Featured Properties</h2>
              </div>
              <SliderNav id="featured" tone="brand" />
            </div>

            <div className="relative featured-properties-slider">
              <Swiper
                modules={[Navigation, Autoplay]}
                spaceBetween={24}
                slidesPerView={1}
                navigation={{ prevEl: '.featured-prev', nextEl: '.featured-next' }}
                autoplay={{ delay: 6000, disableOnInteraction: false }}
                loop={featured.length > 3}
                breakpoints={{ 640: { slidesPerView: 1.5 }, 768: { slidesPerView: 1 }, 1024: { slidesPerView: 1.3 } }}
                className="!pb-12"
              >
                {featured.map((property) => (
                  <SwiperSlide key={property.id}>
                    <PropertyCardHorizontal property={property} href={getPropertyPath(property)} />
                  </SwiperSlide>
                ))}
              </Swiper>
              <div className="pointer-events-none absolute right-0 top-0 z-10 hidden h-full w-32 bg-gradient-to-l from-white via-white/50 to-transparent md:block" />
            </div>
          </div>
        </section>
      )} */}

      {/* Featured */}
      {featured.length > 0 && (
        <section className="relative pt-10 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-brand-50/50 via-white to-white pointer-events-none" />
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-brand-200/30 blur-3xl rounded-full pointer-events-none" />

          <style>{`@keyframes featured-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>

          <div className="container-x relative">
            {/* Header + project switcher */}
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
              <div>
                <span className="text-brand-500 font-semibold text-sm uppercase">Featured Properties</span>
                <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-1">Handpicked for You</h2>
                {/* <p className="text-sm text-neutral-500 mt-1">Explore our top projects, one at a time</p> */}
              </div>

              <div className="flex items-end gap-3 min-w-0">
                <div className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {featured.slice(0, 6).map((p, i) => {
                    const isActive = i === active;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => swiperRef.current?.slideToLoop(i)}
                        aria-label={`Show ${p.title}`}
                        aria-current={isActive}
                        className={`group/thumb shrink-0 w-28 text-left transition-all duration-300 ${isActive ? 'opacity-100' : 'opacity-60 hover:opacity-100'
                          }`}
                      >
                        <span
                          className={`relative block h-16 overflow-hidden rounded-lg border-2 transition-colors ${isActive ? 'border-amber-400' : 'border-transparent'
                            }`}
                        >
                          <img src={p.image_url} alt="" className="h-full w-full object-cover" loading="lazy" />
                          {isActive && (
                            <span className="absolute inset-x-0 bottom-0 h-1 bg-black/20">
                              <span
                                key={active}
                                className="block h-full origin-left bg-amber-400"
                                style={{
                                  animation: 'featured-progress 6000ms linear forwards',
                                  animationPlayState: playing ? 'running' : 'paused',
                                }}
                              />
                            </span>
                          )}
                        </span>
                        <span
                          className={`mt-1.5 block truncate text-xs ${isActive ? 'font-semibold text-neutral-900' : 'text-neutral-500'
                            }`}
                        >
                          {p.title}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Controls */}
                <div className="hidden sm:flex items-center gap-2 pb-6">
                  <button
                    type="button"
                    onClick={() => swiperRef.current?.slidePrev()}
                    aria-label="Previous project"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white hover:border-amber-400 hover:bg-amber-50 transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {/* <button
                    type="button"
                    onClick={() => {
                      const s = swiperRef.current;
                      if (!s) return;
                      if (playing) s.autoplay.pause();
                      else s.autoplay.resume();
                      setPlaying(!playing);
                    }}
                    aria-label={playing ? 'Pause autoplay' : 'Play autoplay'}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-950 text-white hover:bg-amber-400 hover:text-neutral-950 transition-colors"
                  >
                    {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button> */}
                  <button
                    type="button"
                    onClick={() => swiperRef.current?.slideNext()}
                    aria-label="Next project"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white hover:border-amber-400 hover:bg-amber-50 transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Slider */}
            <div
              className="relative featured-properties-slider
          [&_.swiper-slide]:transition-all [&_.swiper-slide]:duration-500
          [&_.swiper-slide:not(.swiper-slide-active)]:opacity-40
          [&_.swiper-slide:not(.swiper-slide-active)]:scale-[0.97]
          [&_.swiper-slide:not(.swiper-slide-active)]:blur-[1px]"
            >
              <Swiper
                modules={[Navigation, Autoplay]}
                onSwiper={(s) => (swiperRef.current = s)}
                onSlideChange={(s) => setActive(s.realIndex)}
                spaceBetween={24}
                slidesPerView={1}
                autoplay={{ delay: 6000, disableOnInteraction: false, pauseOnMouseEnter: true }}
                loop={featured.length > 3}
                breakpoints={{ 640: { slidesPerView: 1.5 }, 768: { slidesPerView: 1 }, 1024: { slidesPerView: 1.3 } }}
                className="!pb-12"
              >
                {featured.map((property) => (
                  <SwiperSlide key={property.id}>
                    <PropertyCardHorizontal property={property} href={getPropertyPath(property)} />
                  </SwiperSlide>
                ))}
              </Swiper>

              {/* Right-edge fade + floating next button over the peeking card */}
              <div className="pointer-events-none absolute right-0 top-0 z-10 hidden h-[calc(100%-3rem)] w-40 bg-gradient-to-l from-white via-white/70 to-transparent lg:block" />
              {/* <button
                type="button"
                onClick={() => swiperRef.current?.slideNext()}
                aria-label="Next project"
                className="absolute right-6 top-[calc(50%-1.5rem)] z-20 hidden h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-neutral-200 hover:bg-amber-400 hover:ring-amber-400 transition-colors lg:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button> */}
            </div>
          </div>
        </section>
      )}

      {/* Property types */}
      <section className="pt-10 pb-10">
        <div className="container-x">
          <div className="flex items-center justify-between">
            <div className="text-left mb-12">
              <span className="text-brand-500 font-semibold text-sm uppercase">Explore by category</span>
              <h2 className="font-serif text-2xl md:text-2xl font-bold text-neutral-900 mt-1 mb-3">Browse by Property Type</h2>
              <p className="text-neutral-500 max-w-2xl">
                From luxury apartments, independent villas, and plots to commercial spaces, find the property type that suits you.
              </p>
            </div>
            <Link
              href={allPropertiesHref()}
              className="group hidden items-center gap-2 rounded-full py-1.5 pl-5 pr-1.5 text-sm font-semibold text-neutral-900 transition-all duration-300 hover:border-brand-600 md:flex"
            >
              View All Properties
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((c) => {
              const Icon = CATEGORY_TILE[c.slug].icon;
              return (
                <Link
                  key={c.slug}
                  href={categoryHref(c.slug)}
                  className="group flex flex-col items-start p-4 bg-white rounded-xl border border-neutral-200 hover:border-brand-400 hover:shadow-lg transition-all"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-50 text-red-500 group-hover:bg-brand-600 group-hover:text-white transition-colors mb-4">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="font-sans font-semibold text-neutral-900 mb-1 text-left text-sm md:text-lg">{c.label}</h3>
                  <p className="text-xs text-neutral-400">{CATEGORY_TILE[c.slug].blurb}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Exclusive */}
      {exclusive.length > 0 && (
        <section className="relative pt-10 bg-amber-50">
          {/* <div className="pointer-events-none absolute left-1/4 top-0 h-[260px] w-[720px] -translate-x-1/2 rounded-full bg-amber-200/30 blur-3xl" /> */}
          <div className="container-x">
            <div className="flex items-end justify-between mb-10">
              <div>
                {/* <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#d9b66a] via-[#e6c981] to-[#c9a45c] py-1.5 pl-2 pr-3.5 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-950">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-950/90">
                    <Crown className="h-3 w-3 text-amber-300" strokeWidth={2.25} />
                  </span>
                  OneMillionSqFt&apos;s
                </span> */}
                <span className="inline-flex whitespace-nowrap bg-gradient-to-b from-[#d9b66a] via-[#e6c981] to-[#c9a45c] bg-clip-text text-transparent text-sm font-bold uppercase tracking-wider">
                  {/* <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-950/90 mr-1">
                    <Crown className="h-3 w-3 text-amber-300" strokeWidth={2.25} />
                  </span> */}
                  OneMillionSqFt&apos;s
                </span>
                <h2 className="font-serif text-2xl md:text-2xl font-bold text-neutral-900 mt-2">Exclusive Projects to Explore</h2>
                {/* <p className="mt-4 text-sm leading-relaxed text-neutral-500">
                  Exclusive projects you will only find with us, with early access and offers you won&apos;t see elsewhere.
                </p> */}
                {/* <div className="mt-4 flex items-center justify-start gap-3" aria-hidden="true">
                  <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-400" />
                  <span className="h-2 w-2 rotate-45 bg-amber-400" />
                  <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-400" />
                </div> */}
              </div>
              <SliderNav id="exclusive" tone="gold" />
            </div>

            <div className="relative exclusive-properties-slider">
              <Swiper
                modules={[Navigation, Autoplay]}
                spaceBetween={26}
                slidesPerView={1}
                navigation={{ prevEl: '.exclusive-prev', nextEl: '.exclusive-next' }}
                autoplay={{ delay: 6000, disableOnInteraction: false }}
                loop={exclusive.length > 3}
                breakpoints={{
                  640: { slidesPerView: 1.5 },
                  768: { slidesPerView: 2 },
                  1024: { slidesPerView: 2.4 },
                }}
                className="!pb-12"
              >
                {exclusive.map((property) => (
                  <SwiperSlide key={property.id}>
                    <PropertyCardPremium property={property} href={getPropertyPath(property)} />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        </section>
      )}

      {/* Newly added */}
      {latest.length > 0 && (
        <section className="pt-10 bg-neutral-100">
          <div className="container-x">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="text-brand-500 font-semibold text-sm uppercase tracking-wider">Explore More</span>
                <h2 className="font-serif text-2xl md:text-2xl font-bold text-neutral-900 mt-2">Newly-added Properties</h2>
              </div>
              <SliderNav id="latest" tone="light" />
            </div>

            <div className="relative featured-properties-slider">
              <Swiper
                modules={[Navigation, Autoplay]}
                spaceBetween={24}
                slidesPerView={1}
                navigation={{ prevEl: '.latest-prev', nextEl: '.latest-next' }}
                autoplay={{ delay: 6000, disableOnInteraction: false }}
                loop={latest.length > 4}
                breakpoints={{ 640: { slidesPerView: 1.5 }, 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3.2 } }}
                className="!pb-12"
              >
                {latest.map((property) => (
                  <SwiperSlide key={property.id}>
                    <PropertyCardNewLaunch property={property} href={getPropertyPath(property)} />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        </section>
      )}

      {/* Browse by status */}
      <section className="py-10 bg-amber-50">
        <div className="container-x">
          <div className="mb-12 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-red-500">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
              </span>
              Find by availability
            </span>
            <h2 className="font-serif text-2xl md:text-2xl font-bold text-neutral-900 mt-3 tracking-tight">Browse by Property Status</h2>
            <p className="text-neutral-600 mt-4 text-base md:text-md leading-relaxed">
              Explore projects based on their current stage — from homes you can move into today to plots ready for construction.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {POSSESSION.map((p) => {
              const tile = STATUS_TILES[p.slug];
              const Icon = tile.icon;
              return (
                <Link
                  key={p.slug}
                  href={possessionHref(p.slug)}
                  aria-label={`Browse ${p.label} properties`}
                  className="group relative flex flex-col p-5 rounded-2xl border bg-white text-left overflow-hidden hover:shadow-lg hover:border-brand-600 hover:shadow-neutral-200/60 transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                >
                  <div className="absolute bottom-0 inset-x-0 h-1 bg-red-600 opacity-70 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${tile.soft} ${tile.softHover} transition-all duration-300 group-hover:scale-105 group-hover:shadow-sm`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="text-neutral-400 group-hover:text-brand-500 transition-colors duration-300">
                      <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h3 className="font-sans font-semibold text-neutral-900 text-lg leading-snug group-hover:text-brand-600 transition-colors duration-300">
                      {p.label}
                    </h3>
                    <p className="text-xs text-neutral-600 leading-snug line-clamp-2">{tile.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* High demand */}
      {inDemand.length > 0 && (
        <section className="py-10">
          <div className="container-x">
            <div className="mb-10">
              <span className="text-brand-500 font-semibold text-sm uppercase tracking-wider">Handpicked for you</span>
              <h2 className="font-serif text-2xl md:text-2xl font-bold text-neutral-900 mt-2">High-demand projects to invest now</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {inDemand.map((property) => (
                <PropertySmallCard key={property.id} property={property} href={getPropertyPath(property)} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Browse by BHK */}
      <section className="py-10 bg-amber-50">
        <div className="container-x">
          <div className="mb-8">
            <span className="text-sm font-semibold uppercase text-brand-500">Browse by BHK</span>
            <h2 className="font-serif text-2xl md:text-2xl font-bold text-neutral-900 mt-2">Find by Specifications</h2>
            <p className="text-neutral-600 mt-3 max-w-2xl">
              Explore homes based on the number of bedrooms that suit your lifestyle and requirements.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {BHK_TILES.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group relative overflow-hidden rounded-2xl bg-white border border-neutral-200 p-4 text-left transition-all duration-300 hover:shadow-xl hover:border-brand-300"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-red-500 transition-colors duration-300 group-hover:bg-brand-600 group-hover:text-white">
                    <Bed className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-neutral-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-brand-600" />
                </div>
                <h3 className="font-sans text-xl font-bold text-neutral-900">{item.title}</h3>
                <p className="mt-1 text-sm text-neutral-500">{item.description}</p>
                <div className="absolute bottom-0 left-0 h-1 w-0 bg-brand-600 transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Top cities */}
      <section className="py-10 md:py-16 bg-white">
        <div className="container-x">
          <div className="text-left mb-12">
            <span className="inline-flex items-center gap-2 rounded-full text-sm uppercase font-semibold text-brand-500 mb-4">
              <MapPin className="h-3.5 w-3.5" />
              Explore by Location
            </span>
            <h2 className="font-serif text-2xl md:text-2xl font-bold text-neutral-900 mb-3">Browse by Top Cities</h2>
            <p className="text-neutral-500 max-w-2xl text-sm md:text-base">
              Explore curated properties in South India&apos;s most dynamic real estate markets
            </p>
          </div>

          <div className="space-y-16">
            {CITIES.map((city) => {
              const rail = cities.find((c) => c.slug === city.slug);
              const copy = CITY_COPY[city.slug];
              return (
                <div key={city.slug} className="bg-amber-50 p-2 md:p-4 rounded-2xl shadow-sm border border-neutral-200">
                  <div className="relative h-72 md:h-80 rounded-2xl overflow-hidden mb-4 group">
                    <div className="absolute inset-0 bg-gradient-to-br from-neutral-400 via-neutral-600 to-neutral-500" />
                    {/* <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" /> */}
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-cover bg-center bg-black/20 grayscale"
                      style={{ backgroundImage: "url('https://res.cloudinary.com/dib2kvojz/image/upload/v1796972784/vibrant-sunset-scene-featuring-modern-buildings-palm-trees-near-tranquil-waterway_zoo8a2.jpg')" }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/30" />

                    <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                      <div>
                        <h3 className="font-serif text-3xl font-medium text-white mb-2">{city.name}</h3>
                        {copy && <p className="text-white/80 mb-3 max-w-xl text-sm md:text-base">{copy.blurb}</p>}
                        <div className="relative z-10 flex flex-wrap gap-2">
                          {copy?.localities.map((l) => (
                            <Link
                              key={l.slug}
                              href={localityHref(city.slug, l.slug)}
                              className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-white/90 backdrop-blur-sm transition-colors hover:bg-white/25"
                            >
                              {l.name}
                            </Link>
                          ))}
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-2 self-start md:self-end rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-neutral-900 shadow-lg transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white">
                        View all in {city.name}
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>

                    {/* Whole banner links to the city search; locality pills sit above it (z-10) */}
                    <Link
                      href={cityHref(city.slug)}
                      aria-label={`View all properties in ${city.name}`}
                      className="absolute inset-0 z-[5]"
                    />
                  </div>

                  {rail && rail.properties.length > 0 && (
                    <PropertySmallCardSlider label={`${formatCount(rail.count)} properties available`}>
                      {rail.properties.map((property) => (
                        <div key={property.id} className="w-[320px] sm:w-[380px] shrink-0 snap-start">
                          <PropertySmallCard property={property} href={getPropertyPath(property)} />
                        </div>
                      ))}
                    </PropertySmallCardSlider>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      <BuilderCards builders={builders} />

      <PostCta />

      <WhyChooseUs />

      {/* News & articles */}
      <section className="relative overflow-hidden bg-amber-50 py-10">
        <div className="container-x relative">
          <div className="mb-12 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              {/* <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-brand-600">
                From the journal
              </span> */}
              <h2 className="font-serif text-2xl font-bold leading-tight text-neutral-900 md:text-3xl">News &amp; Articles</h2>
              <p className="mt-3 text-neutral-500">
                Market trends, buying guides, and expert perspectives to help you make informed real estate decisions.
              </p>
            </div>

            <Link
              href={PATHS.blog}
              className="group hidden items-center gap-2 rounded-full py-1.5 pl-5 pr-1.5 text-sm font-semibold text-neutral-900 transition-all duration-300 hover:border-brand-600 md:flex"
            >
              View All Articles
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {posts[0] && (
              <Link
                href={`/blog/${posts[0].slug}`}
                className="group relative col-span-1 overflow-hidden rounded-2xl border border-neutral-200 bg-white text-left transition-all duration-500 hover:shadow-2xl hover:shadow-neutral-200/60 lg:col-span-7"
              >
                <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[420px]">
                  <img
                    src={posts[0].image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
                  <span className="absolute left-4 top-4 inline-flex items-center rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md border border-white/20">
                    {posts[0].category}
                  </span>
                  <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all duration-300 group-hover:border-brand-600 group-hover:bg-brand-600">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                    <div className="mb-3 flex items-center gap-4 text-xs font-medium text-white/70">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {posts[0].date}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {posts[0].readTime} min read
                      </span>
                    </div>
                    <h3 className="mb-3 max-w-2xl font-sans text-md font-semibold leading-snug text-white md:text-2xl">
                      {posts[0].title}
                    </h3>
                    <p className="max-w-xl text-sm leading-relaxed text-white/75 line-clamp-2">{posts[0].excerpt}</p>
                  </div>
                </div>
              </Link>
            )}

            <div className="flex flex-col gap-4 lg:col-span-5">
              {posts.slice(1, 4).map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-1 gap-4 overflow-hidden rounded-2xl border border-neutral-200 bg-white p-3 text-left transition-all duration-300 hover:border-brand-200 hover:shadow-lg hover:shadow-neutral-200/50 sm:gap-5 sm:p-4"
                >
                  <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-32">
                    <img
                      src={post.image}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center py-0.5">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand-600">
                        {post.category}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-neutral-400">
                        <Clock className="h-3 w-3" />
                        {post.readTime} min
                      </span>
                    </div>
                    <h4 className="font-sans text-[15px] font-semibold leading-snug text-neutral-900 transition-colors duration-300 line-clamp-1 group-hover:text-brand-600 sm:text-base">
                      {post.title}
                    </h4>
                    <p className="mt-1.5 hidden text-xs leading-relaxed text-neutral-500 line-clamp-2 sm:block">{post.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-10 text-center md:hidden">
            <Link
              href={PATHS.blog}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-brand-600/25"
            >
              View All Articles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <TestimonialSection />

      {/* Closing CTA */}
      <section className="relative py-20 bg-brand-600">

        {/* <img
          src="https://res.cloudinary.com/dib2kvojz/image/upload/v1795686297/san-lorenzo-beach-buildings-scape-gijon-asturias-spain-hand-drawn-black-white-vector_fafj0o.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 brightness-0 invert"
        /> */}

        <div className="container-x text-center">
          <h2 className="font-serif text-2xl md:text-4xl font-bold text-white mb-4">Ready to Find Your Dream Home?</h2>
          <p className="text-white/80 mb-8 max-w-2xl mx-auto">
            Browse our extensive collection of verified properties or get in touch with our team for personalized assistance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={allPropertiesHref()}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-white text-brand-600 font-semibold hover:bg-neutral-100 transition-colors"
            >
              Browse Properties <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href={SITE.phoneHref}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-brand-700 text-white font-semibold hover:bg-brand-800 transition-colors"
            >
              <Phone className="h-5 w-5" /> Talk to an Expert
            </a>
          </div>
        </div>
        <StickyPropertyAd ad={FEATURED_AD} />
        {/* <StickyChatBot /> */}
        {/* <StickyExpertTab /> */}
        {/* Developed by Jagatheeswaran */}
        {/* <p>Developed by Jagatheeswaran</p> */}
      </section>
    </div>
  );
}
