import { Suspense } from "react";
import MenuClient from "@/components/MenuClient";

export const metadata = { title: "Menu — AL HUBZ" };

export default function MenuPage() {
  return (
    <div className="pt-28">
      <Suspense fallback={<div className="section-pad">Loading menu…</div>}>
        <MenuClient />
      </Suspense>
    </div>
  );
}
