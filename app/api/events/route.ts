import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/database/mongoose";
import Event from "@/database/event.model";

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const formData = await req.formData();

        // 1. Extract raw form fields
        const title = (formData.get("title") as string)?.trim();
        const description = (formData.get("description") as string)?.trim();
        const overview = (formData.get("overview") as string)?.trim();
        const image = (formData.get("image") as string)?.trim();
        const venue = (formData.get("venue") as string)?.trim();
        const location = (formData.get("location") as string)?.trim();
        const date = (formData.get("date") as string)?.trim();
        const time = (formData.get("time") as string)?.trim();
        const mode = (formData.get("mode") as string)?.trim();
        const audience = (formData.get("audience") as string)?.trim();
        const organizer = (formData.get("organizer") as string)?.trim();

        const rawTotalSeats = formData.get("totalSeats") || formData.get("capacity");
        const rawPrice = formData.get("price");

        // 2. Parse JSON arrays for tags and agenda safely
        let tags: string[] = [];
        let agenda: string[] = [];

        try {
            const rawTags = formData.get("tags");
            if (rawTags && typeof rawTags === "string") {
                tags = JSON.parse(rawTags);
            }

            const rawAgenda = formData.get("agenda");
            if (rawAgenda && typeof rawAgenda === "string") {
                agenda = JSON.parse(rawAgenda);
            }
        } catch (parseError) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid JSON format for 'tags' or 'agenda'. Must be JSON arrays.",
                },
                { status: 400 }
            );
        }

        // 3. Construct clean payload matching IEvent schema strictly
        const eventPayload = {
            title,
            description,
            overview: overview || description, // Fallback to description if overview isn't passed separately
            image,
            venue,
            location,
            date,
            time,
            mode: mode || "In-person", // Default mode
            audience: audience || "General", // Default audience
            organizer: organizer || "DevEvent", // Default organizer
            tags,
            agenda,
            totalSeats: rawTotalSeats ? Number(rawTotalSeats) : 100,
            price: rawPrice ? Number(rawPrice) : 0,
            isPublished: formData.get("isPublished") !== "false",
        };

        // 4. Create document in MongoDB
        const createdEvent = await Event.create(eventPayload);

        return NextResponse.json(
            {
                success: true,
                message: "Event created successfully.",
                event: createdEvent,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("CREATE EVENT ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Event creation failed.",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        await connectDB();

        const events = await Event.find().sort({ createdAt: -1 });

        return NextResponse.json(
            {
                success: true,
                message: "Events fetched successfully.",
                events,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET EVENTS ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Event fetching failed.",
                error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}