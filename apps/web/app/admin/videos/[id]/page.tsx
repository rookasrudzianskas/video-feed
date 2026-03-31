import { notFound } from "next/navigation";

import { getAdminVideoById } from "@video-feed/db";

import { VideoEditor } from "@/components/admin/video-editor";

export default async function AdminVideoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = await getAdminVideoById(id);

  if (!video) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Video detail</div>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{video.title}</h1>
      </div>
      <VideoEditor video={video} />
    </div>
  );
}
