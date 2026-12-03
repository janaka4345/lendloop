import { Suspense } from "react";
import { AppNavbar } from "@/components/layout/app-navbar";
import { ListingDetailWorkbench } from "@/features/lending/components/listing-detail-workbench";

async function ListingDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ListingDetailWorkbench listingId={id} />;
}

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen">
      <AppNavbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Suspense fallback={<div className="bg-muted h-96 animate-pulse rounded-xl" />}>
          <ListingDetailContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}
