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
    // Optional rich fields (used by the blog detail page)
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
        image: '',
        category: 'Market Trends',
        date: 'Oct 1, 2026',
        readTime: 2,
        tags: ['Market Trends', 'Chennai', 'Hotspots', 'OMR', 'GST Road'],
        takeaways: [
            'Hotspots grow around metro expansion, new roads, employment hubs, schools, hospitals and retail.',
            'OMR, GST Road, Porur–Poonamallee, Sriperumbudur–Oragadam and Ponneri–Red Hills are the corridors to watch in 2026.',
            'Growth varies by micro-market, so verify current pricing and project timelines before committing.',
        ],
        body: [
            {
                type: 'p',
                text: 'Chennai’s property market is expanding in every direction. Infrastructure upgrades, IT and industrial growth, and improved connectivity are reshaping where people want to live, rent, and set up business. Whether you’re a buyer, tenant, or property owner, knowing where growth is heading can help you make smarter decisions.',
            },
            { type: 'h2', text: 'What Creates a Property Hotspot?' },
            {
                type: 'p',
                text: 'Hotspots rarely appear overnight. They typically grow around metro expansion, new roads, employment hubs, schools, hospitals, and retail. When these come together, demand rises for homes, rentals, and commercial spaces.',
            },
            { type: 'h2', text: 'Areas Worth Watching in 2026' },
            {
                type: 'list',
                items: [
                    'OMR and the IT Corridor (Perungudi to Siruseri): Anchored by IT parks and offices, this stretch continues to attract working professionals, driving demand for rentals and office spaces.',
                    'GST Road (Tambaram to Chengalpattu): Strong rail and road links and relatively affordable pricing make this belt popular with first-time homebuyers and families.',
                    'Porur and Poonamallee: Ongoing metro expansion and improved connectivity are lifting interest in both residential and commercial properties.',
                    'Sriperumbudur and Oragadam: Industrial and manufacturing growth creates demand for warehouses, factory spaces, and worker housing.',
                    'Ponneri and Red Hills (North Chennai): Port-linked logistics and infrastructure upgrades are drawing investors seeking early-stage opportunities.',
                ],
            },
            {
                type: 'p',
                text: 'Growth varies by micro-market, so always verify current pricing and project timelines before committing.',
            },
            { type: 'h2', text: 'For Property Owners and Landlords' },
            {
                type: 'p',
                text: 'If you own a flat, shop, office, or plot in one of these emerging areas, timing and visibility matter. Properties listed with clear photos, accurate details, and the right audience get enquiries faster, whether you want to rent or sell.',
            },
            { type: 'h2', text: 'For Buyers and Tenants' },
            {
                type: 'p',
                text: 'Look beyond price. Check commute times, upcoming infrastructure, neighbourhood amenities, and rental demand. A well-curated listing platform lets you compare residential, rental, and commercial options in one place, saving time and reducing guesswork.',
            },
            {
                type: 'cta',
                title: 'Find the Right Space with One Million Sqft',
                text: 'As a trusted property listing company, One Million Sqft connects owners, businesses, and direct customers through verified listings for homes, rentals, and commercial spaces across Chennai. Whether you want to list your property or find your next one, we make the process simple and transparent.',
                closing: 'List your property or start your search with One Million Sqft today.',
            },
        ],
    },
    {
        id: 2,
        slug: 'plot-vs-apartment-smarter-investment-chennai',
        title: 'Plot vs Apartment: Which Is the Smarter Property Investment in Chennai?',
        excerpt:
            'Land appreciation or rental income? How to choose between a plot and an apartment based on your goals, budget and timeline.',
        image: '',
        category: 'Buying Guide',
        date: 'Oct 8, 2026',
        readTime: 2,
        tags: ['Buying Guide', 'Plots', 'Apartments', 'Investment', 'Chennai'],
        takeaways: [
            'Plots offer land appreciation and freedom to build, but earn no rent until built on and need careful title and approval checks.',
            'Apartments offer ready-to-use value, rental income and amenities, but buildings age and maintenance charges recur.',
            'Many investors hold a plot for appreciation and an apartment for steady income.',
        ],
        body: [
            {
                type: 'p',
                text: 'It’s one of the most common questions in Chennai real estate: should you buy a plot or an apartment? Both can build wealth, but they suit different goals, budgets, and timelines. Here’s how to decide.',
            },
            { type: 'h2', text: 'The Case for Plots' },
            {
                type: 'list',
                items: [
                    'Land appreciation. Land is a finite resource, and plots in growing corridors often appreciate well as infrastructure and demand develop. Unlike buildings, land doesn’t depreciate.',
                    'Freedom to build. You decide when and how to construct, whether a custom home, rental units, or a commercial space.',
                    'Lower maintenance. There are no society fees or shared-facility costs while the plot stays vacant.',
                    'The trade-offs. Plots generate no rental income until built on, and they need careful checks on title, approvals (DTCP/CMDA), and encroachment risk. Construction adds cost and time later.',
                ],
            },
            { type: 'h2', text: 'The Case for Apartments' },
            {
                type: 'list',
                items: [
                    'Ready-to-use value. Apartments can be lived in or rented out quickly, offering regular rental income, which is especially attractive near IT hubs and business districts.',
                    'Amenities and security. Gated communities provide shared facilities, security, and convenience.',
                    'Easier entry. Smaller ticket sizes and home loan availability make apartments more accessible for first-time buyers.',
                    'The trade-offs. Buildings age, maintenance charges recur, and the land share is a smaller portion of the value, so appreciation can be slower than for well-located plots.',
                ],
            },
            { type: 'h2', text: 'How to Choose' },
            {
                type: 'list',
                items: [
                    'Choose a plot if you have a long-term horizon, want flexibility, and can handle the legal due diligence and later construction.',
                    'Choose an apartment if you want rental income, a ready home, or a lower-effort investment.',
                    'Consider both if your budget allows. Many investors hold a plot for appreciation and an apartment for steady income.',
                ],
            },
            {
                type: 'p',
                text: 'Whichever you pick, location drives returns. Look at connectivity, upcoming infrastructure, and rental demand, and always verify documents, approvals, and developer credibility before paying any advance.',
            },
            {
                type: 'cta',
                title: 'Explore Your Options with One Million Sqft',
                text: 'As a trusted property listing company, One Million Sqft helps buyers, investors, and owners compare plots, apartments, rentals, and commercial spaces across Chennai in one place. If you own property, you can also list it and reach genuine customers directly.',
                closing: 'Start your search or list your property with One Million Sqft today.',
            },
        ],
    },
    {
        id: 3,
        slug: 'how-technology-is-changing-the-way-chennai-buys-property',
        title: 'From Scroll to Site Visit: How Technology Is Changing the Way Chennai Buys Property',
        excerpt:
            'Online search, virtual tours, maps and instant enquiries are making property decisions faster, clearer and more informed.',
        image: '',
        category: 'Technology',
        date: 'Oct 15, 2026',
        readTime: 2,
        tags: ['Technology', 'Online Search', 'Virtual Tours', 'Chennai'],
        takeaways: [
            'Buyers now shortlist properties on their phones, using filters for location, budget, type and size.',
            'Photos, video walkthroughs, maps and verified listings build confidence before a site visit.',
            'Technology speeds up discovery, but physical visits and document checks still matter.',
        ],
        body: [
            {
                type: 'p',
                text: 'A few years ago, buying property in Chennai meant visiting agents, driving across the city, and relying on word of mouth. Today, the journey often begins on a phone screen. From the first scroll to the final site visit, technology is making property decisions faster, clearer, and more informed.',
            },
            { type: 'h2', text: '1. Search Starts Online' },
            {
                type: 'p',
                text: 'Buyers and tenants now shortlist properties from their phones before speaking to anyone. Filters for location, budget, property type, and size help them compare residential, rental, and commercial options in minutes rather than weeks.',
            },
            { type: 'h2', text: '2. Visuals Build Confidence' },
            {
                type: 'p',
                text: 'High-quality photos, video walkthroughs, and virtual tours let people explore a space before stepping inside. This saves time for buyers and helps owners attract serious enquiries instead of casual browsers.',
            },
            { type: 'h2', text: '3. Maps and Location Data' },
            {
                type: 'p',
                text: 'Digital maps show commute times, nearby schools, hospitals, metro stations, and business hubs. Buyers can judge a neighbourhood’s real convenience, which matters especially in a sprawling city like Chennai.',
            },
            { type: 'h2', text: '4. Transparency and Verification' },
            {
                type: 'p',
                text: 'Online platforms make details easier to access: pricing, specifications, amenities, and ownership information. Verified listings reduce the risk of outdated or misleading information, though buyers should still check titles and approvals independently.',
            },
            { type: 'h2', text: '5. Faster Communication' },
            {
                type: 'p',
                text: 'Instant enquiries, WhatsApp conversations, and online scheduling mean owners and buyers connect directly and quickly. Site visits become more focused, because both sides arrive better prepared.',
            },
            { type: 'h2', text: '6. Smarter Choices for Owners' },
            {
                type: 'p',
                text: 'Technology helps property owners too. Whether you want to rent out an office, sell a plot, or lease a shop, listing online puts your property in front of a wider audience, including business owners and direct customers actively searching.',
            },
            { type: 'h2', text: 'The Human Touch Still Matters' },
            {
                type: 'p',
                text: 'Technology speeds up discovery, but big decisions still need physical visits, document checks, and honest conversations. The best experience combines digital convenience with real-world confirmation.',
            },
            {
                type: 'cta',
                title: 'Discover Your Next Property with One Million Sqft',
                text: 'As a trusted property listing company, One Million Sqft brings together homes, rentals, and commercial spaces in one easy platform, helping owners reach the right audience and helping buyers find the right space with confidence.',
            },
        ],
    },
    {
        id: 4,
        slug: 'rise-of-commercial-spaces-in-chennai',
        title: 'The Rise of Commercial Spaces in Chennai: Where Should Businesses Look Next?',
        excerpt:
            'The locations to watch for offices, retail, warehouses and factories — and how to pick the right commercial space.',
        image: '',
        category: 'Commercial',
        date: 'Oct 22, 2026',
        readTime: 2,
        tags: ['Commercial', 'Office Space', 'Warehouses', 'Retail', 'Chennai'],
        takeaways: [
            'Metro and road expansion, IT and manufacturing growth, co-working and retail are driving commercial demand.',
            'OMR, Guindy–Ambattur, Porur–Poonamallee, Sriperumbudur–Oragadam and prime retail areas each suit different businesses.',
            'Verify ownership, approvals, lease terms and permitted usage before signing.',
        ],
        body: [
            {
                type: 'p',
                text: 'Chennai’s business landscape is evolving quickly. Startups, IT firms, manufacturers, retailers, and service providers are all expanding, and each needs the right space in the right location. Whether you’re looking to rent, lease, or buy, knowing where commercial demand is heading can give your business a real advantage.',
            },
            { type: 'h2', text: 'What’s Driving Commercial Growth?' },
            {
                type: 'p',
                text: 'Several factors are fuelling demand: metro and road expansion, growth in IT and manufacturing, the rise of co-working and flexible offices, and a steady increase in retail and food businesses. As these trends continue, new commercial pockets are emerging beyond the traditional city centre.',
            },
            { type: 'h2', text: 'Locations Businesses Should Watch' },
            {
                type: 'list',
                items: [
                    'OMR and Perungudi to Siruseri: The established IT corridor remains a strong choice for offices, co-working spaces, and service businesses that want access to a skilled workforce.',
                    'Guindy and Ambattur: Long-standing industrial and business hubs, well suited to offices, small manufacturing units, and logistics operations.',
                    'Porur and Poonamallee: Improved connectivity is creating opportunities for retail outlets, clinics, showrooms, and mid-sized offices.',
                    'Sriperumbudur and Oragadam: Home to major manufacturing clusters, these areas suit warehouses, factories, and supplier units.',
                    'Anna Nagar, T. Nagar, and Adyar: Prime retail and professional locations where footfall and visibility are high, though rents are higher too.',
                ],
            },
            {
                type: 'p',
                text: 'Availability and rental rates vary by micro-market, so verify current details before committing.',
            },
            { type: 'h2', text: 'How to Choose the Right Commercial Space' },
            {
                type: 'list',
                items: [
                    'Match location to your customer. Retail and service businesses need footfall and visibility, while warehouses and factories need highway access and space.',
                    'Check connectivity. Consider employee commute, parking, and proximity to suppliers or clients.',
                    'Plan for growth. Choose a space that can scale with your team or operations.',
                    'Verify the paperwork. Confirm ownership, approvals, lease terms, and permitted usage before signing.',
                ],
            },
            { type: 'h2', text: 'For Property Owners' },
            {
                type: 'p',
                text: 'If you own an office, shop, warehouse, or commercial plot in these growing areas, listing it with clear photos and accurate details helps you reach serious business tenants and buyers faster.',
            },
            {
                type: 'cta',
                title: 'Find the Right Space with One Million Sqft',
                text: 'As a trusted property listing company, One Million Sqft brings together commercial spaces, rentals, and residential properties in one easy platform, helping business owners find the right location and helping property owners reach the right audience.',
            },
        ],
    },
    {
        id: 5,
        slug: 'what-buyers-look-for-before-a-site-visit',
        title: 'Why Property Listings Matter: What Buyers Actually Look for Before Making a Site Visit',
        excerpt:
            'Photos, accurate details, location, pricing and verification — what makes a listing earn a visit, and how owners can improve theirs.',
        image: '',
        category: 'Listing Tips',
        date: 'Oct 29, 2026',
        readTime: 2,
        tags: ['Listing Tips', 'Property Listings', 'Site Visit', 'Owners'],
        takeaways: [
            'Buyers decide on a screen, in seconds, whether a property is worth a site visit.',
            'Clear photos, accurate details, exact location, transparent pricing and verification build trust.',
            'Quick responses and easy visit scheduling keep serious buyers engaged.',
        ],
        body: [
            {
                type: 'p',
                text: 'Before anyone books a site visit, they’ve already made a decision: this property is worth their time. That decision happens on a screen, in seconds, based on what the listing shows. For owners, a strong listing is the difference between a flood of serious enquiries and a silent phone. For buyers, it’s the filter that saves hours of travel across Chennai.',
            },
            { type: 'h2', text: '1. Clear, Honest Photos' },
            {
                type: 'p',
                text: 'Buyers want to see the real space. Bright, well-framed images of every room, the exterior, and the surroundings build trust instantly. Blurry, dark, or missing photos make people assume something is being hidden.',
            },
            { type: 'h2', text: '2. Accurate Details' },
            {
                type: 'p',
                text: 'Size, price, property type, floor, facing, age, and amenities should be easy to find and correct. Vague or inconsistent information leads to wasted calls and lost credibility. For commercial spaces, details like frontage, parking, power backup, and permitted usage matter just as much.',
            },
            { type: 'h2', text: '3. Exact Location and Connectivity' },
            {
                type: 'p',
                text: 'Buyers judge a property by its surroundings as much as its walls. They look for proximity to metro stations, main roads, schools, hospitals, offices, and markets. A map and a clear locality description help them picture daily life or business operations there.',
            },
            { type: 'h2', text: '4. Transparent Pricing' },
            {
                type: 'p',
                text: 'Clear pricing, along with details on maintenance charges, deposits, or negotiability, helps buyers and tenants decide quickly. Hidden costs discovered later are one of the fastest ways to lose a serious lead.',
            },
            { type: 'h2', text: '5. Verification and Legal Clarity' },
            {
                type: 'p',
                text: 'Genuine buyers look for signs that a listing is trustworthy: confirmed ownership, approvals, and up-to-date availability. Outdated or fake listings frustrate users and waste everyone’s time. Buyers should still verify documents independently before paying any advance.',
            },
            { type: 'h2', text: '6. Easy Ways to Connect' },
            {
                type: 'p',
                text: 'A visible contact option, quick responses, and flexible visit scheduling keep interest alive. The faster an owner or agent responds, the more likely a buyer is to follow through.',
            },
            { type: 'h2', text: 'For Owners: Make Your Listing Work Harder' },
            {
                type: 'p',
                text: 'Complete details, quality visuals, and honest descriptions attract fewer time-wasters and more genuine buyers and tenants, whether you’re offering a home, shop, office, or plot.',
            },
            {
                type: 'cta',
                title: 'List Smarter with One Million Sqft',
                text: 'As a trusted property listing company, One Million Sqft helps owners present their homes, rentals, and commercial spaces to the right audience, and helps buyers find verified, detailed options in one place.',
            },
        ],
    },
];