import { getAdminDashboardSummary } from "@video-feed/db";

import { AdminDashboard } from "@/components/admin/admin-dashboard";

export default async function AdminPage() {
  const summary = await getAdminDashboardSummary();

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Overview</div>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Dashboard</h1>
      </div>
      <AdminDashboard summary={summary} />
    </div>
  );
}
