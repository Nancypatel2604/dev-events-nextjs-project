import Link from "next/link";
import Image from "next/image";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, TicketCheck, Trash2 } from "lucide-react";

export interface BookingEvent {
    _id: string;
    title: string;
    image?: string;
    location: string;
    date: string | Date;
    slug?: string;
}

export interface BookingItem {
    _id: string;
    email: string;
    createdAt: string | Date;
    // Populated event; may be null if the referenced event was removed.
    eventId: BookingEvent | null;
}

interface BookingCardProps {
    booking: BookingItem;
    onCancel?: (bookingId: string) => void;
}

export default function BookingCard({ booking, onCancel }: BookingCardProps) {
    const event = booking.eventId;
    const isEventActive = Boolean(event);

    const handleCancel = async () => {
        if (!confirm("Are you sure you want to cancel this booking?")) return;

        try {
            const res = await fetch(`/api/bookings/${booking._id}`, {
                method: "DELETE",
            });

            if (res.ok && onCancel) {
                onCancel(booking._id);
            }
        } catch (err) {
            console.error("Failed to cancel booking:", err);
        }
    };

    return (
        <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-md">
            {/* Event Image Banner */}
            <div className="relative aspect-video w-full overflow-hidden bg-muted">
                <Image
                    src={event?.image || "/images/event-placeholder.png"}
                    alt={event?.title || "Event Image"}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover"
                />
                <div className="absolute right-3 top-3">
                    {isEventActive ? (
                        <Badge variant="default" className="gap-1 shadow">
                            <TicketCheck className="h-3.5 w-3.5" /> Booked
                        </Badge>
                    ) : (
                        <Badge variant="destructive" className="shadow">
                            Event Unavailable
                        </Badge>
                    )}
                </div>
            </div>

            {/* Booking Details */}
            <div className="flex flex-1 flex-col justify-between p-4 space-y-4">
                <div className="space-y-2">
                    {/* Location */}
                    {event?.location && (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Image
                                src="/icons/pin.svg"
                                alt=""
                                width={14}
                                height={14}
                                className="shrink-0"
                            />
                            <span className="truncate">{event.location}</span>
                        </div>
                    )}

                    {/* Title */}
                    <h3 className="line-clamp-2 text-base font-semibold text-foreground">
                        {event?.title ?? "Event no longer available"}
                    </h3>
                </div>

                {/* Date & Metadata */}
                <div className="space-y-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                    {event?.date && (
                        <div className="flex items-center gap-1.5">
                            <Image
                                src="/icons/calendar.svg"
                                alt=""
                                width={14}
                                height={14}
                                className="shrink-0"
                            />
                            <span>Event Date: {formatDate(event.date)}</span>
                        </div>
                    )}

                    <div className="flex flex-col gap-1 pt-1 text-[11px] text-muted-foreground/80">
                        <p className="truncate">
                            <span className="font-medium text-foreground">Booked by:</span>{" "}
                            {booking.email}
                        </p>
                        <p>
                            <span className="font-medium text-foreground">Booked on:</span>{" "}
                            {formatDate(booking.createdAt)}
                        </p>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2">
                    {event?.slug && (
                        <Link
                            href={`/events/${event.slug}`}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-input bg-background py-2 text-xs font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                        >
                            <span>View Details</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                    )}

                    {onCancel && (
                        <button
                            onClick={handleCancel}
                            className="inline-flex items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20 transition-colors"
                            title="Cancel Booking"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
