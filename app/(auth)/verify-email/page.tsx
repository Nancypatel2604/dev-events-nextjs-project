"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import VerifyEmailCard from "@/components/VerifyEmailCard";

export default function VerifyEmailPage() {
    return (
        <main className="flex min-h-screen items-center justify-center px-4">
            <Suspense
                fallback={
                    <div className="flex items-center gap-2 text-white">
                        <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
                        Loading verification page...
                    </div>
                }
            >
                <VerifyEmailCard />
            </Suspense>
        </main>
    );
}