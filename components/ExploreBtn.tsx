"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface ExploreBtnProps {
    className?: string;
    targetId?: string;
}

export default function ExploreBtn({
                                       className,
                                       targetId = "events",
                                   }: ExploreBtnProps) {
    const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        const element = document.getElementById(targetId);
        if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <a
            href={`#${targetId}`}
            onClick={handleScroll}
            id="explore-btn"
            className={cn(
                "group inline-flex items-center justify-center gap-2 px-6 py-3 mt-7 mx-auto rounded-full font-medium text-primary-foreground bg-primary hover:bg-primary/90 transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary/20",
                className
            )}
        >
            <span>Explore Events</span>
            <Image
                src="/icons/arrow-down.svg"
                alt=""
                width={20}
                height={20}
                className="transition-transform group-hover:translate-y-1"
            />
        </a>
    );
}
