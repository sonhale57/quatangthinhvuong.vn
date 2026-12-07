import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getAllSiteSettings } from "@/lib/settings";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const hdrs = await headers();
  const pathname = hdrs.get("x-invoke-path") || "";

  // Allow /admin/login without shell
  const user = await getCurrentUser();
  if (!user) {
    if (pathname === "/admin/login") {
      return <>{children}</>;
    }
    return <>{children}</>;
  }

  const settings = await getAllSiteSettings();

  return (
    <AdminShell user={user} identity={settings.identity}>
      {children}
    </AdminShell>
  );
}
