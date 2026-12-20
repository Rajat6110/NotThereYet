import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AdminRail } from "@/components/admin/AdminRail";
import { prisma } from "@/lib/prisma";

// Always per-request: these pages depend on the visitor's session.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Studio",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");

  const inboxCount = await prisma.media.count({ where: { trip_id: null } });

  return (
    <div className="flex min-h-svh bg-paper text-ink">
      <div className="sticky top-0 hidden h-svh w-60 shrink-0 md:block">
        <AdminRail inboxCount={inboxCount} />
      </div>
      <main id="main" className="paper-grain relative min-w-0 flex-1 bg-paper px-4 py-10 sm:px-8 lg:px-12">
        {/* Mobile rail — compact, thumb-friendly */}
        <details className="mb-6 md:hidden">
          <summary className="cursor-pointer text-meta uppercase text-moss">STUDIO MENU</summary>
          <div className="mt-3 h-[26rem] overflow-hidden rounded-sm">
            <AdminRail inboxCount={inboxCount} />
          </div>
        </details>
        {children}
      </main>
    </div>
  );
}