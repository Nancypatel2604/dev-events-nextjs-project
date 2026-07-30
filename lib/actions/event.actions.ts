'use server';

import { Event, connectToDatabase, IEvent } from '@/database';

/**
 * Fetches similar published events based on matching tags, excluding the current event.
 *
 * @param slug - The slug of the reference event.
 * @param limit - Max number of similar events to return (default: 4).
 */
export const getSimilarEventsBySlug = async (
    slug: string,
    limit: number = 4
): Promise<IEvent[]> => {
    try {
        // 1. Sanitize & validate input
        if (!slug || typeof slug !== 'string' || slug.trim() === '') {
            return [];
        }

        // 2. Ensure database connection
        await connectToDatabase();

        // 3. Find the target event
        const currentEvent = await Event.findOne(
            { slug: slug.trim(), isPublished: true },
            { _id: 1, tags: 1 } // Only fetch fields needed for the query
        ).lean();

        // 4. Return empty array if target event does not exist or has no tags
        if (!currentEvent || !currentEvent.tags || currentEvent.tags.length === 0) {
            return [];
        }

        // 5. Query for similar published events matching at least one tag
        const similarEvents = await Event.find({
            _id: { $ne: currentEvent._id },
            isPublished: true,
            tags: { $in: currentEvent.tags },
        })
            .select('title slug description image date time location venue price bookedSeats totalSeats tags')
            .limit(limit)
            .lean();

        // 6. Deep clone / JSON serialize to safely pass Mongoose ObjectIDs & Dates to RSC
        return JSON.parse(JSON.stringify(similarEvents));
    } catch (error) {
        console.error('Error fetching similar events by slug:', error);
        return [];
    }
};