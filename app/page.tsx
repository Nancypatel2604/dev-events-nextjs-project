import ExploreBtn from "@/components/ExploreBtn";
import EventCard from "@/components/EventCard";
import staticEvents from "@/lib/constants";
import { IEvent } from "@/database";
import {cacheLife} from "next/cache";

const page = async () => {
    'use cache';
    cacheLife('hours')
    const response = await fetch("http://localhost:3000/api/events");
    const data = await response.json();

    // Merge MongoDB events with static events
    const events = [...staticEvents, ...data.events];

    return (
        <section>
            <h1 className="text-center">
                The Hub for Every Dev <br /> Event You Can't Miss
            </h1>

            <p className="text-center mt-5">
                Hackathons, Meetups, and Conferences, All in one Place
            </p>

            <ExploreBtn />

            <div className="mt-20 space-y-7">
                <h3>Featured Events</h3>

                <ul className="events">
                    {events.map((event: IEvent) => (
                        <li key={event.slug}>
                            <EventCard {...event} />
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
};

export default page;