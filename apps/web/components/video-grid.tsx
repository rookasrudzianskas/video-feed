import type { FeedItem } from "@video-feed/db";

import { VideoCard } from "@/components/video-card";

export function VideoGrid({ items }: { items: FeedItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {items.map((item, index) => (
        <VideoCard index={index} item={item} key={item.id} />
      ))}
    </div>
  );
}
