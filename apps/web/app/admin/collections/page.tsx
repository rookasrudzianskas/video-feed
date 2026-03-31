import { prisma } from "@video-feed/db";

import { CollectionsManager } from "@/components/admin/collections-manager";

export default async function AdminCollectionsPage() {
  const collections = await prisma.collection.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      published: true,
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Curation</div>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Collections</h1>
      </div>
      <CollectionsManager collections={collections} />
    </div>
  );
}
