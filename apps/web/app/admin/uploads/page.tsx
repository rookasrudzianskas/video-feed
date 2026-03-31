import { UploadForm } from "@/components/admin/upload-form";

export default function AdminUploadsPage() {
  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Ingestion</div>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Uploads</h1>
      </div>
      <UploadForm />
    </div>
  );
}
