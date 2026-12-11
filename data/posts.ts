export type Block =
    | { type: 'p'; text: string }
    | { type: 'h2'; text: string }
    | { type: 'quote'; text: string; cite?: string }
    | { type: 'image'; src: string; caption: string }
    | { type: 'list'; items: string[] }
    | { type: 'cta'; title: string; text: string; closing?: string };

export interface BlogPost {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    image: string;
    category: string;
    date: string;
    readTime: number;
    // Optional rich fields. If omitted, the detail page uses defaults.
    author?: { name: string; role: string; avatar: string };
    tags?: string[];
    takeaways?: string[];
    body?: Block[];
}

export const posts: BlogPost[] = [
    {
        id: 1,
        slug: 'chennai-real-estate-2026-next-property-hotspots',
        title: 'Chennai Real Estate 2026: Which Areas Are Becoming the Next Property Hotspots?',
        excerpt:
            'From OMR and GST Road to Porur, Oragadam and Ponneri — the corridors where infrastructure and jobs are driving demand.',
        image:
            'https://res.cloudinary.com/dib2kvojz/image/upload/v1796964509/modern-buildings-city-against-sky-sunset_dv5kgy.jpg',
        category: 'Market Trends',
        date: 'Oct 1, 2026',
        readTime: 2,
    },
    {
        id: 2,
        slug: 'plot-vs-apartment-smarter-investment-chennai',
        title: 'Plot vs Apartment: Which Is the Smarter Property Investment in Chennai?',
        excerpt:
            'Land appreciation or rental income? How to choose between a plot and an apartment based on your goals, budget and timeline.',
        image:
            'https://res.cloudinary.com/dib2kvojz/image/upload/v1796965157/building-field-with-blue-sky-background_zqmuha.jpg',
        category: 'Buying Guide',
        date: 'Oct 8, 2026',
        readTime: 2,
    },
    {
        id: 3,
        slug: 'how-technology-is-changing-the-way-chennai-buys-property',
        title: 'From Scroll to Site Visit: How Technology Is Changing the Way Chennai Buys Property',
        excerpt:
            'Online search, virtual tours, maps and instant enquiries are making property decisions faster, clearer and more informed.',
        image:
            'https://res.cloudinary.com/dib2kvojz/image/upload/v1796965158/person-interacting-with-real-estate-interface-tablet-office_zgdjoa.jpg',
        category: 'Technology',
        date: 'Oct 15, 2026',
        readTime: 2,
    },
    {
        id: 4,
        slug: 'rise-of-commercial-spaces-in-chennai',
        title: 'The Rise of Commercial Spaces in Chennai: Where Should Businesses Look Next?',
        excerpt:
            'The locations to watch for offices, retail, warehouses and factories — and how to pick the right commercial space.',
        image:
            'https://res.cloudinary.com/dib2kvojz/image/upload/v1796965157/3d-rendering-illustration-robots-lead-business-development-leaving-people-career-ladder_j0n3dz.jpg',
        category: 'Commercial',
        date: 'Oct 22, 2026',
        readTime: 2,
    },
    {
        id: 5,
        slug: 'what-buyers-look-for-before-a-site-visit',
        title: 'Why Property Listings Matter: What Buyers Actually Look for Before Making a Site Visit',
        excerpt:
            'Photos, accurate details, location, pricing and verification — what makes a listing earn a visit, and how owners can improve theirs.',
        image:
            'https://res.cloudinary.com/dib2kvojz/image/upload/v1796965157/person-using-digital-tablet-laptop-with-virtual-real-estate-interface-featuring-house_vrzjcz.jpg',
        category: 'Listing Tips',
        date: 'Oct 29, 2026',
        readTime: 2,
    },
];