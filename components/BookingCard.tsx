import Image from "next/image";

export interface BookingEvent {
    _id: string;
    title: string;
    image: string;
    location: string;
    date: string;
    slug?: string;
}

export interface BookingItem {
    _id: string;
    email: string;
    createdAt: string;
    // Populated event; may be null if the referenced event was removed.
    eventId: BookingEvent | null;
}

/**
 * Formats an ISO date-ish string into a readable date. Falls back to the
 * raw value when it cannot be parsed.
 */
function formatDate(value?: string): string {
    if (!value) return "—";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

const BookingCard = ({ booking }: { booking: BookingItem }) => {
    const event = booking.eventId;

    return (
        <div id="event-cards">
            <Image
                src={event?.image ?? "/images/event-full.png"}
                alt={event?.title ?? "Event"}
                width={410}
                height={300}
                className="poster"
            />

            <p className="title">{event?.title ?? "Event no longer available"}</p>

            {event?.location && (
                <div className="flex flex-row gap-2">
                    <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
                    <p>{event.location}</p>
                </div>
            )}

            <div className="datetime">
                <div>
                    <Image src="/icons/calendar.svg" alt="event date" width={14} height={14} />
                    <p>{formatDate(event?.date)}</p>
                </div>
            </div>

            <p>Booked by: {booking.email}</p>
            <p>Booked on: {formatDate(booking.createdAt)}</p>
        </div>
    );
};

export default BookingCard;
