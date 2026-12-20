import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { LoginForm } from "@/features/admin/LoginForm";

// Always per-request: these pages depend on the visitor's session.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in — The Studio",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect("/admin");

  return (
    <div className="paper-grain flex min-h-svh items-center justify-center bg-paper px-4 text-ink">
      <div className="w-full max-w-sm">
        <p className="font-serif text-xl font-semibold tracking-hair text-forest">
          NOT THERE YET<span className="text-ochre">.</span>
        </p>
        <p className="mt-1 text-meta-sm uppercase tracking-meta text-moss">THE STUDIO</p>
        <div className="mt-10 border border-paper-line bg-paper-b p-8">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-meta-sm uppercase text-ink/40">
          FOR THE OWNER ONLY
        </p>
      </div>
    </div>
  );
}