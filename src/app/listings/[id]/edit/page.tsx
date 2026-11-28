import { Suspense } from "react";
import { AppNavbar } from "@/components/layout/app-navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EditListingView } from "@/features/listings/components/edit-listing-view";

async function EditListingContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditListingView listingId={id} />;
}

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="min-h-screen">
      <AppNavbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Edit Listing</CardTitle>
            <CardDescription>
              Update your Listing details or manage photos. Removed photos are deleted permanently
              when you save.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="bg-muted h-72 animate-pulse rounded-lg" />}>
              <EditListingContent params={params} />
            </Suspense>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
