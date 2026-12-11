import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/adminAuth";
import AdminShell from "@/components/admin/AdminShell";

export const metadata = { title: "Admin — AL HUBZ", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// Every page inside the (panel) folder is protected here, on the server.
export default async function PanelLayout({ children }) {
  if (!(await isAdmin())) redirect("/admin/login");
  return <AdminShell>{children}</AdminShell>;
}
