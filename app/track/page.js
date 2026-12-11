import { Suspense } from "react";
import TrackClient from "@/components/TrackClient";

export const metadata = { title: "Track Your Order — AL HUBZ" };

export default function TrackPage() {
  return (
    <div className="section-pad pt-36">
      <Suspense fallback={<div className="skeleton mx-auto h-64 max-w-xl rounded-3xl" />}>
        <TrackClient />
      </Suspense>
    </div>
  );
}
