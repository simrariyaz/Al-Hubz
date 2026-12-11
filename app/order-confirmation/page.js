import { Suspense } from "react";
import ConfirmationClient from "@/components/ConfirmationClient";

export const metadata = { title: "Order Confirmed — AL HUBZ" };

export default function OrderConfirmationPage() {
  return (
    <div className="section-pad pt-36">
      <Suspense fallback={<div className="skeleton mx-auto h-64 max-w-xl rounded-3xl" />}>
        <ConfirmationClient />
      </Suspense>
    </div>
  );
}
