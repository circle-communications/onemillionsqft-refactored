import { useId, type ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/* Unique, brand-themed cover illustrations (pure SVG, no image files) */
/* Colours come from your Tailwind `brand-*` scale, so they follow     */
/* the theme automatically. If a post has a real `image`, it is used  */
/* instead (see <PostCover />).                                        */
/* ------------------------------------------------------------------ */

type Iso = { cx: number; cy: number; w: number; d: number; h: number };

const pt = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;

/** Isometric box. (cx, cy) is the front-bottom corner. */
function Box({
    cx, cy, w, d, h,
    top = 'fill-white/50',
    left = 'fill-white/25',
    right = 'fill-white/10',
    windows = false,
}: Iso & { top?: string; left?: string; right?: string; windows?: boolean }) {
    const k = 0.866;
    const F = [cx, cy], R = [cx + w * k, cy - w * 0.5], L = [cx - d * k, cy - d * 0.5];
    const B = [R[0] + (L[0] - F[0]), R[1] + (L[1] - F[1])];
    const up = (p: number[]) => [p[0], p[1] - h];
    const [F2, R2, L2, B2] = [up(F), up(R), up(L), up(B)];
    const wins: ReactNode[] = [];
    if (windows) {
        const rows = Math.max(1, Math.floor(h / 26));
        const cols = Math.max(1, Math.floor(w / 22));
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const t = (c + 0.5) / cols;
                const x = F[0] + (R[0] - F[0]) * t;
                const y = F[1] + (R[1] - F[1]) * t - (r + 0.5) * (h / rows);
                wins.push(
                    <rect key={`${r}-${c}`} x={x - 4} y={y - 5} width={8} height={10} rx={1.5}
                        className={(r + c) % 3 === 0 ? 'fill-brand-200' : 'fill-white/60'} />,
                );
            }
        }
    }
    return (
        <g>
            <polygon points={[F, L, L2, F2].map((p) => pt(p[0], p[1])).join(' ')} className={left} />
            <polygon points={[F, R, R2, F2].map((p) => pt(p[0], p[1])).join(' ')} className={right} />
            <polygon points={[F2, R2, B2, L2].map((p) => pt(p[0], p[1])).join(' ')} className={top} />
            {wins}
        </g>
    );
}

/** Flat isometric plate (a plot of land). */
function Plate({ cx, cy, w, d, grid = 4 }: { cx: number; cy: number; w: number; d: number; grid?: number }) {
    const k = 0.866;
    const F = [cx, cy], R = [cx + w * k, cy - w * 0.5], L = [cx - d * k, cy - d * 0.5];
    const B = [R[0] + (L[0] - F[0]), R[1] + (L[1] - F[1])];
    const lines: ReactNode[] = [];
    for (let i = 1; i < grid; i++) {
        const t = i / grid;
        lines.push(
            <line key={`a${i}`} x1={F[0] + (R[0] - F[0]) * t} y1={F[1] + (R[1] - F[1]) * t}
                x2={L[0] + (B[0] - L[0]) * t} y2={L[1] + (B[1] - L[1]) * t} className="stroke-white/30" strokeWidth={1.5} />,
            <line key={`b${i}`} x1={F[0] + (L[0] - F[0]) * t} y1={F[1] + (L[1] - F[1]) * t}
                x2={R[0] + (B[0] - R[0]) * t} y2={R[1] + (B[1] - R[1]) * t} className="stroke-white/30" strokeWidth={1.5} />,
        );
    }
    return (
        <g>
            <polygon points={[F, R, B, L].map((p) => pt(p[0], p[1])).join(' ')} className="fill-white/20 stroke-white/60" strokeWidth={2} />
            {lines}
        </g>
    );
}

function Pin({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M0 0 C-16 -22 -22 -30 -22 -42 A22 22 0 1 1 22 -42 C22 -30 16 -22 0 0Z" className="fill-white" />
            <circle cx="0" cy="-42" r="9" className="fill-brand-600" />
        </g>
    );
}

/* ---------- 5 compositions ---------- */

function MapArt() {
    const hot: [number, number, number][] = [[560, 300, 1], [330, 360, 0.8], [250, 170, 0.7], [610, 140, 0.8]];
    return (
        <g>
            {/* street grid */}
            {Array.from({ length: 9 }).map((_, i) => (
                <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100 - 120} y2={500} className="stroke-white/10" strokeWidth={2} />
            ))}
            {Array.from({ length: 6 }).map((_, i) => (
                <line key={`h${i}`} x1={0} y1={i * 100} x2={800} y2={i * 100 + 60} className="stroke-white/10" strokeWidth={2} />
            ))}
            {/* corridor */}
            <path d="M-20 420 C 200 380, 320 300, 480 270 S 720 120, 840 90" className="fill-none stroke-white/30" strokeWidth={26} strokeLinecap="round" />
            <path d="M-20 420 C 200 380, 320 300, 480 270 S 720 120, 840 90" className="fill-none stroke-brand-200" strokeWidth={3} strokeDasharray="14 14" strokeLinecap="round" />
            {/* ripples */}
            {hot.map(([x, y, s], i) => (
                <g key={i}>
                    <circle cx={x} cy={y} r={90 * s} className="fill-white/10 stroke-white/30" strokeWidth={1.5} />
                    <circle cx={x} cy={y} r={55 * s} className="fill-white/10 stroke-white/40" strokeWidth={1.5} />
                    <circle cx={x} cy={y} r={20 * s} className="fill-brand-200/70" />
                </g>
            ))}
            <Pin x={560} y={292} s={1.3} />
            <Pin x={250} y={162} s={0.9} />
            <Pin x={610} y={132} s={1} />
            <Pin x={330} y={352} s={0.95} />
        </g>
    );
}

function VersusArt() {
    return (
        <g>
            <Plate cx={250} cy={380} w={230} d={230} grid={5} />
            {/* survey stakes */}
            <line x1={250} y1={380} x2={250} y2={300} className="stroke-white" strokeWidth={4} />
            <polygon points="250,300 290,312 250,324" className="fill-brand-200" />
            <Box cx={560} cy={400} w={120} d={120} h={230} windows />
            <Box cx={640} cy={360} w={70} d={70} h={150} windows top="fill-white/40" />
            <Box cx={500} cy={360} w={60} d={60} h={110} windows top="fill-white/40" />
            <circle cx={400} cy={250} r={44} className="fill-white" />
            <text x={400} y={262} textAnchor="middle" className="fill-brand-600" fontSize={34} fontWeight={800}>vs</text>
        </g>
    );
}

function PhoneArt() {
    return (
        <g>
            <circle cx={400} cy={250} r={210} className="fill-white/10" />
            <circle cx={400} cy={250} r={150} className="fill-white/10" />
            {/* phone */}
            <rect x={300} y={40} width={200} height={420} rx={34} className="fill-white/90" />
            <rect x={312} y={56} width={176} height={388} rx={24} className="fill-brand-50" />
            <rect x={366} y={64} width={68} height={8} rx={4} className="fill-brand-200" />
            <rect x={324} y={90} width={152} height={118} rx={14} className="fill-brand-400" />
            <path d="M324 190 L370 140 L405 178 L430 154 L476 200 L476 194 Q476 208 462 208 L338 208 Q324 208 324 194Z" className="fill-brand-200" />
            <circle cx={440} cy={118} r={12} className="fill-white" />
            <rect x={324} y={222} width={110} height={10} rx={5} className="fill-brand-700" />
            <rect x={324} y={244} width={150} height={8} rx={4} className="fill-brand-200" />
            <rect x={324} y={260} width={120} height={8} rx={4} className="fill-brand-200" />
            <rect x={324} y={288} width={72} height={30} rx={15} className="fill-brand-500" />
            <rect x={404} y={288} width={72} height={30} rx={15} className="fill-brand-100" />
            <rect x={324} y={338} width={152} height={44} rx={12} className="fill-white stroke-brand-200" strokeWidth={2} />
            <circle cx={346} cy={360} r={10} className="fill-brand-400" />
            <rect x={364} y={352} width={80} height={7} rx={3.5} className="fill-brand-300" />
            <rect x={364} y={364} width={54} height={6} rx={3} className="fill-brand-100" />
            {/* floating chips */}
            <g transform="translate(130 120)">
                <rect width={150} height={58} rx={16} className="fill-white" />
                <circle cx={30} cy={29} r={15} className="fill-brand-100" />
                <path d="M30 22 a6 6 0 0 1 6 6 c0 5 -6 10 -6 10 s-6 -5 -6 -10 a6 6 0 0 1 6 -6z" className="fill-brand-600" />
                <rect x={54} y={20} width={74} height={8} rx={4} className="fill-brand-700" />
                <rect x={54} y={34} width={52} height={7} rx={3.5} className="fill-brand-200" />
            </g>
            <g transform="translate(540 90)">
                <rect width={130} height={58} rx={16} className="fill-white" />
                <circle cx={30} cy={29} r={15} className="fill-brand-500" />
                <polygon points="26,21 26,37 40,29" className="fill-white" />
                <rect x={54} y={20} width={58} height={8} rx={4} className="fill-brand-700" />
                <rect x={54} y={34} width={40} height={7} rx={3.5} className="fill-brand-200" />
            </g>
            <g transform="translate(560 330)">
                <rect width={150} height={58} rx={16} className="fill-white" />
                <circle cx={30} cy={29} r={15} className="fill-brand-100" />
                <path d="M22 26 a8 7 0 0 1 16 0 a8 7 0 0 1 -9 6 l-5 4 1 -5 a8 7 0 0 1 -3 -5z" className="fill-brand-600" />
                <rect x={54} y={20} width={76} height={8} rx={4} className="fill-brand-700" />
                <rect x={54} y={34} width={48} height={7} rx={3.5} className="fill-brand-200" />
            </g>
            <g transform="translate(110 340)">
                <rect width={140} height={58} rx={16} className="fill-white" />
                <circle cx={30} cy={29} r={15} className="fill-brand-500" />
                <path d="M22 29 l6 6 11 -12" className="fill-none stroke-white" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
                <rect x={54} y={20} width={64} height={8} rx={4} className="fill-brand-700" />
                <rect x={54} y={34} width={44} height={7} rx={3.5} className="fill-brand-200" />
            </g>
        </g>
    );
}

function CommercialArt() {
    return (
        <g>
            <Plate cx={400} cy={470} w={420} d={420} grid={8} />
            <Box cx={260} cy={400} w={90} d={90} h={250} windows />
            <Box cx={400} cy={430} w={110} d={110} h={330} windows />
            <Box cx={520} cy={380} w={80} d={80} h={190} windows />
            {/* warehouse */}
            <Box cx={640} cy={430} w={150} d={70} h={70} top="fill-white/30" windows={false} />
            <polygon points="640,430 640,392 700,358 700,396" className="fill-white/0" />
            {[0, 1, 2].map((i) => (
                <rect key={i} x={662 + i * 30} y={398 - i * 14 + 0} width={20} height={26} rx={2} className="fill-brand-200/80" transform={`skewY(-30) translate(0 ${i * 17 + 330})`} />
            ))}
            {/* connector arc + badges */}
            <path d="M170 140 C 300 40, 560 40, 690 150" className="fill-none stroke-white/60" strokeWidth={3} strokeDasharray="6 10" strokeLinecap="round" />
            <circle cx={170} cy={140} r={22} className="fill-white" />
            <rect x={160} y={132} width={20} height={16} rx={2} className="fill-brand-600" />
            <circle cx={690} cy={150} r={22} className="fill-white" />
            <path d="M680 156 l8 -12 8 12z M690 144 v-0" className="fill-brand-600" />
            <circle cx={430} cy={72} r={26} className="fill-brand-200" />
            <text x={430} y={82} textAnchor="middle" className="fill-brand-700" fontSize={26} fontWeight={800}>₹</text>
        </g>
    );
}

function ListingArt() {
    return (
        <g>
            <circle cx={640} cy={110} r={120} className="fill-white/10" />
            <circle cx={140} cy={420} r={90} className="fill-white/10" />
            {/* listing card */}
            <rect x={190} y={60} width={420} height={380} rx={28} className="fill-white" />
            <rect x={206} y={76} width={388} height={190} rx={20} className="fill-brand-400" />
            <circle cx={520} cy={122} r={22} className="fill-brand-100" />
            <path d="M206 232 L300 150 L360 205 L420 140 L594 266 L206 266Z" className="fill-brand-300" />
            <path d="M206 266 L206 250 L330 190 L420 250 L500 196 L594 250 L594 266Z" className="fill-brand-500" />
            {/* house */}
            <polygon points="360,248 410,200 460,248" className="fill-white" />
            <rect x={372} y={248} width={76} height={18} className="fill-white" />
            <rect x={400} y={236} width={20} height={30} className="fill-brand-600" />
            {/* price + rows */}
            <rect x={206} y={286} width={120} height={20} rx={10} className="fill-brand-700" />
            <rect x={206} y={316} width={250} height={10} rx={5} className="fill-brand-200" />
            {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(206 ${346 + i * 30})`}>
                    <circle cx={11} cy={11} r={11} className="fill-brand-100" />
                    <path d="M5.5 11 l4 4 7 -8" className="fill-none stroke-brand-600" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
                    <rect x={30} y={6} width={[190, 150, 170][i]} height={10} rx={5} className="fill-brand-100" />
                </g>
            ))}
            <rect x={470} y={366} width={110} height={42} rx={21} className="fill-brand-500" />
            <rect x={490} y={383} width={70} height={8} rx={4} className="fill-white" />
            {/* verified shield */}
            <g transform="translate(560 40)">
                <path d="M60 0 L112 18 V62 C112 96 90 118 60 130 C30 118 8 96 8 62 V18Z" className="fill-brand-600 stroke-white" strokeWidth={6} />
                <path d="M36 64 l18 18 32 -36" className="fill-none stroke-white" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            </g>
        </g>
    );
}

const ARTS = [MapArt, VersusArt, PhoneArt, CommercialArt, ListingArt];

export function PostArt({ variant = 0, className = '' }: { variant?: number; className?: string }) {
    const uid = useId().replace(/:/g, '');
    const Art = ARTS[((variant % ARTS.length) + ARTS.length) % ARTS.length];
    return (
        <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
            <defs>
                <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="currentColor" className="text-brand-400" />
                    <stop offset="1" stopColor="currentColor" className="text-brand-700" />
                </linearGradient>
                <pattern id={`d${uid}`} width="28" height="28" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1.6" className="fill-white/25" />
                </pattern>
            </defs>
            <rect width="800" height="500" fill={`url(#g${uid})`} />
            <rect width="800" height="500" fill={`url(#d${uid})`} />
            <Art />
        </svg>
    );
}

type CoverPost = { id: number; image?: string; title: string };

/** Uses the post's real image if one is set, otherwise the generated art. */
export function PostCover({ post, className = '' }: { post: CoverPost; className?: string }) {
    if (post.image) {
        return <img src={post.image} alt={post.title} loading="lazy" className={`object-cover ${className}`} />;
    }
    return <PostArt variant={post.id - 1} className={className} />;
}