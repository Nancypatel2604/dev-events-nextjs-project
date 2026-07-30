// app/events/page.tsx
import ExploreBtn from "@/components/ExploreBtn";
import EventCard from "@/components/EventCard";
import staticEvents from "@/lib/constants";
import connectDB from "@/database/mongoose";
import Event, { IEvent } from "@/database/event.model";
import { cacheLife } from "next/cache";

async function getDatabaseEvents(): Promise<IEvent[]> {
    try {
        await connectDB();

        const events = await Event.find({ isPublished: { $ne: false } })
            .sort({ date: 1 })
            .lean();

        // Serialize MongoDB BSON objects (_id, dates) for React Server Components
        return JSON.parse(JSON.stringify(events));
    } catch (error) {
        console.error("Error fetching dynamic events from MongoDB:", error);
        return [];
    }
}

const EventsPage = async () => {
    "use cache";
    cacheLife("hours");

    const apiEvents = await getDatabaseEvents();

    // Deduplicate and merge dynamic events with static events safely
    const eventsMap = new Map();

    // 1. Load static fallback events first
    staticEvents.forEach((evt: any) => {
        if (evt.slug) eventsMap.set(evt.slug, evt);
    });

    // 2. Override or insert dynamic MongoDB events
    apiEvents.forEach((evt: any) => {
        if (evt.slug) eventsMap.set(evt.slug, evt);
    });

    const mergedEvents = Array.from(eventsMap.values());

    return (
        <section id="home" className="py-12">
            <h1 className="text-center text-4xl font-extrabold sm:text-6xl">
                The Hub for Every Dev <br /> Event You Can't Miss
            </h1>

            <p className="subheading">
                Hackathons, Meetups, and Conferences, All in one Place
            </p>

            <div className="mt-8 flex justify-center">
                <ExploreBtn />
            </div>

            <div className="mt-20 space-y-7">
                <h3 className="text-2xl font-bold">Featured Events</h3>

                {mergedEvents.length > 0 ? (
                    <ul className="events">
                        {mergedEvents.map((event: any, index: number) => (
                            <li key={event.slug || event._id || index}>
                                <EventCard {...event} />
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
                        No events found at this time. Check back soon!
                    </div>
                )}
            </div>
        </section>
    );
};

export default EventsPage;