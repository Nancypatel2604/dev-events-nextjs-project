export interface EventItem {
    image: string;
    title: string;
    slug: string;
    location: string;
    date: string;
    time: string;
}

export const events: EventItem[] = [
    {
        image: "/images/event1.png",
        title: "Next.js Conf 2026",
        slug: "nextjs-conf-2026",
        location: "San Francisco, CA",
        date: "October 22, 2026",
        time: "9:00 AM PDT",
    },
    {
        image: "/images/event2.png",
        title: "Google I/O 2026",
        slug: "google-io-2026",
        location: "Mountain View, CA",
        date: "May 12, 2026",
        time: "10:00 AM PDT",
    },
    {
        image: "/images/event3.png",
        title: "React Summit 2026",
        slug: "react-summit-2026",
        location: "Amsterdam, Netherlands",
        date: "June 18, 2026",
        time: "9:30 AM CEST",
    },
    {
        image: "/images/event4.png",
        title: "GitHub Universe 2026",
        slug: "github-universe-2026",
        location: "San Francisco, CA",
        date: "November 3, 2026",
        time: "9:00 AM PST",
    },
    {
        image: "/images/event5.png",
        title: "AWS re:Invent 2026",
        slug: "aws-reinvent-2026",
        location: "Las Vegas, NV",
        date: "November 30, 2026",
        time: "8:00 AM PST",
    },
    {
        image: "/images/event6.png",
        title: "ETHGlobal Hackathon 2026",
        slug: "ethglobal-hackathon-2026",
        location: "New York, NY",
        date: "September 25, 2026",
        time: "5:00 PM EDT",
    },
    {
        image: "/images/event7.png",
        title: "JSNation 2026",
        slug: "jsnation-2026",
        location: "Amsterdam, Netherlands",
        date: "June 12, 2026",
        time: "9:00 AM CEST",
    },
    {
        image: "/images/event8.png",
        title: "KubeCon + CloudNativeCon 2026",
        slug: "kubecon-cloudnativecon-2026",
        location: "Chicago, IL",
        date: "November 10, 2026",
        time: "8:30 AM CST",
    },
];

export default events;
