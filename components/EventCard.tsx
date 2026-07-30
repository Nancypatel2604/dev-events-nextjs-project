import Link from "next/link";
import Image from "next/image";
import { formatDate } from "@/lib/utils";

interface EventCardProps {
    title: string;
    image?: string;
    slug: string;
    location: string;
    date: string | Date;
    time: string;
}

export default function EventCard({
                                      title,
                                      image = "/images/event-placeholder.png",
                                      slug,
                                      location,
                                      date,
                                      time,
                                  }: EventCardProps) {
    return (
        <Link
            href={`/events/${slug}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
            {/* Event Image Container */}
            <div className="relative aspect-video w-full overflow-hidden bg-muted">
                <Image
                    src={image || "/images/event-placeholder.png"}
                    alt={title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
            </div>

            {/* Event Details Content */}
            <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                {/* Location Badge */}
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Image
                        src="/icons/pin.svg"
                        alt=""
                        width={14}
                        height={14}
                        className="shrink-0"
                    />
                    <span className="truncate">{location}</span>
                </div>

                {/* Title */}
                <h3 className="line-clamp-2 text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                    {title}
                </h3>

                {/* Date & Time Footer */}
                <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                        <Image
                            src="/icons/calendar.svg"
                            alt=""
                            width={14}
                            height={14}
                            className="shrink-0"
                        />
                        <span>{formatDate(date)}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <Image
                            src="/icons/clock.svg"
                            alt=""
                            width={14}
                            height={14}
                            className="shrink-0"
                        />
                        <span>{time}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
