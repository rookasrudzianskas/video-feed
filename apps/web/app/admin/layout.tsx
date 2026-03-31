import Link from "next/link";

import { requirePageRole, signOut } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePageRole("VIEWER");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-7xl gap-8 px-4 py-6 lg:grid-cols-[240px_1fr] lg:px-8">
        <aside className="rounded-[28px] border border-white/10 bg-white/5 p-6">
          <div className="text-xs uppercase tracking-[0.16em] text-slate-400">Admin</div>
          <div className="mt-2 text-xl font-semibold">{session.user.email}</div>
          <nav className="mt-8 grid gap-3 text-sm">
            <Link href="/admin">Overview</Link>
            <Link href="/admin/videos">Videos</Link>
            <Link href="/admin/uploads">Uploads</Link>
            <Link href="/admin/collections">Collections</Link>
          </nav>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/admin/login" });
            }}
            className="mt-8"
          >
            <button className="rounded-full border border-white/20 px-4 py-2 text-sm" type="submit">
              Sign out
            </button>
          </form>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
