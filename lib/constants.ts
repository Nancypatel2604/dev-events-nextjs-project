export interface EventItem {
    title: string;
    slug: string;
    description: string;
    overview: string;
    image: string;
    venue: string;
    location: string;
    date: string; // ISO Format: YYYY-MM-DD
    time: string; // HH:mm AM/PM or 24-hour format
    mode: "Online" | "In-Person" | "Hybrid";
    audience: string;
    agenda: string[];
    organizer: string;
    tags: string[];
    totalSeats: number;
    bookedSeats: number;
    price: number;
    isPublished: boolean;
}

export const APP_CONFIG = {
    name: "Dev Events",
    description: "Find and book developer conferences, hackathons, and tech summits worldwide.",
    maxTicketsPerUser: 10,
    paginationLimit: 12,
} as const;

export const EVENTS: EventItem[] = [
    {
        title: "React Summit US 2025",
        slug: "react-summit-us-2025",
        description: "The biggest React conference in the US bringing together web developers, engineers, and maintainers.",
        overview: "Join thousands of React developers to learn about Server Components, Compiler updates, state management, and modern web architecture.",
        image: "/images/event1.png",
        venue: "Palace of Fine Arts",
        location: "San Francisco, CA, USA",
        date: "2025-11-07",
        time: "09:00 AM",
        mode: "In-Person",
        audience: "Frontend Engineers, Full-Stack Developers, UI Architects",
        agenda: ["Keynote: Future of React", "Server Components in Practice", "React Compiler deep dive", "Networking & Workshops"],
        organizer: "GitNation",
        tags: ["react", "javascript", "frontend", "webdev"],
        totalSeats: 500,
        bookedSeats: 120,
        price: 299,
        isPublished: true,
    },
    {
        title: "KubeCon + CloudNativeCon Europe 2026",
        slug: "kubecon-cloudnativecon-eu-2026",
        description: "The Cloud Native Computing Foundation flagship conference gathering adopters and technologists from leading open source communities.",
        overview: "Explore Kubernetes, service meshes, serverless frameworks, and cloud-native observability with core maintainers.",
        image: "/images/event2.png",
        venue: "Messe Wien Exhibition Congress Center",
        location: "Vienna, Austria",
        date: "2026-03-18",
        time: "10:00 AM",
        mode: "In-Person",
        audience: "DevOps Engineers, SREs, Cloud Architects, Platform Engineers",
        agenda: ["Kubernetes 1.32 Release Highlights", "eBPF Security in Production", "GitOps at Scale", "CNCF Community Keynote"],
        organizer: "CNCF",
        tags: ["kubernetes", "docker", "cloud-native", "devops"],
        totalSeats: 1000,
        bookedSeats: 450,
        price: 599,
        isPublished: true,
    },
    {
        title: "AWS re:Invent 2025",
        slug: "aws-reinvent-2025",
        description: "A learning conference hosted by AWS for the global cloud computing community.",
        overview: "Featuring keynote announcements, training and certification opportunities, access to 2,000+ technical sessions, and hands-on labs.",
        image: "/images/event3.png",
        venue: "Venetian Expo & Convention Center",
        location: "Las Vegas, NV, USA",
        date: "2025-12-01",
        time: "08:30 AM",
        mode: "In-Person",
        audience: "Cloud Engineers, Solution Architects, CTOs, Data Scientists",
        agenda: ["Adam Selipsky Keynote", "Generative AI on Bedrock", "Serverless Architecture Patterns", "Builder Expo & Hackathon"],
        organizer: "Amazon Web Services",
        tags: ["aws", "cloud", "ai", "serverless"],
        totalSeats: 2500,
        bookedSeats: 1900,
        price: 1099,
        isPublished: true,
    },
    {
        title: "Next.js Conf 2025",
        slug: "nextjs-conf-2025",
        description: "A global user conference for developers building high-performance web applications with Next.js and React.",
        overview: "Discover what is new in Next.js, Vercel infrastructure, Turbopack optimizations, and App Router paradigms.",
        image: "/images/event4.png",
        venue: "Los Angeles Convention Center",
        location: "Los Angeles, CA, USA (Hybrid)",
        date: "2025-11-12",
        time: "09:30 AM",
        mode: "Hybrid",
        audience: "Next.js Developers, Web Performance Engineers, Tech Founders",
        agenda: ["Next.js Keynote", "Turbopack Benchmarks", "Edge Middleware & Caching", "Panel: Fullstack Web Trends"],
        organizer: "Vercel",
        tags: ["nextjs", "react", "vercel", "fullstack"],
        totalSeats: 800,
        bookedSeats: 800, // Sold out test case
        price: 0, // Free event
        isPublished: true,
    },
    {
        title: "Google Cloud Next 2026",
        slug: "google-cloud-next-2026",
        description: "Google Cloud flagship annual convention for developers, partners, and enterprise tech leaders.",
        overview: "Experience new product launches in Google Cloud, Vertex AI, BigQuery, and Kubernetes Engine.",
        image: "/images/event5.png",
        venue: "San Jose McEnery Convention Center",
        location: "San Jose, CA, USA",
        date: "2026-04-07",
        time: "09:00 AM",
        mode: "In-Person",
        audience: "Enterprise Developers, AI Engineers, Infrastructure Leaders",
        agenda: ["Sundar Pichai Opening Remarks", "Vertex AI Platform Update", "Zero-Trust Cloud Security", "Hands-On Codelabs"],
        organizer: "Google Cloud",
        tags: ["googlecloud", "gcp", "ai", "kubernetes"],
        totalSeats: 1200,
        bookedSeats: 300,
        price: 799,
        isPublished: true,
    },
    {
        title: "ETHGlobal Hackathon: Paris 2026",
        slug: "ethglobal-paris-2026",
        description: "Join hundreds of web3 developers to build decentralized applications, smart contracts, and ZK infrastructure.",
        overview: "36 hours of hacking, technical mentorship, workshops, and over $500k in prize pools.",
        image: "/images/event6.png",
        venue: "Carreau du Temple",
        location: "Paris, France",
        date: "2026-07-10",
        time: "10:00 AM",
        mode: "In-Person",
        audience: "Smart Contract Engineers, Web3 Developers, Cryptographers",
        agenda: ["Opening Ceremony & Sponsor Briefings", "36-Hour Hacking Period", "Project Demos & Judging", "Awards Ceremony"],
        organizer: "ETHGlobal",
        tags: ["ethglobal", "ethereum", "web3", "hackathon"],
        totalSeats: 400,
        bookedSeats: 85,
        price: 0,
        isPublished: true,
    },
    {
        title: "Open Source Summit North America 2026",
        slug: "oss-na-2026",
        description: "The premier event for open source developers, technologists, and community leaders to collaborate and learn.",
        overview: "Covering Linux systems, open source governance, AI/ML models, supply chain security, and embedded systems.",
        image: "/images/event-full.png",
        venue: "Vancouver Convention Centre",
        location: "Vancouver, Canada",
        date: "2026-10-31",
        time: "09:00 AM",
        mode: "In-Person",
        audience: "Open Source Maintainers, Kernel Engineers, Security Analysts",
        agenda: ["State of Open Source 2026", "Software Supply Chain Security", "Linux Kernel Maintainer Summit", "Exhibitor Hall"],
        organizer: "Linux Foundation",
        tags: ["opensource", "linux", "security", "devops"],
        totalSeats: 600,
        bookedSeats: 150,
        price: 450,
        isPublished: true,
    },
];

export default EVENTS;
