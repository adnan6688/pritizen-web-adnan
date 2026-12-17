import { Suspense } from "react";
import ComboDetailsClient from "./ComboDetailsClient";

interface ComboDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

async function ComboDetailsLoader({ params }: ComboDetailsPageProps) {
    const { id } = await params;
    return <ComboDetailsClient comboId={id} />;
}

function ComboPageFallback() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-[#EFECE4]">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#4A5B4C] border-t-transparent" />
        </main>
    );
}

export default function ComboDetailsPage({ params }: ComboDetailsPageProps) {
    return (
        <Suspense fallback={<ComboPageFallback />}>
            <ComboDetailsLoader params={params} />
        </Suspense>
    );
}