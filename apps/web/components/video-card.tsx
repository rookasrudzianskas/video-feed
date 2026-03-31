"use client";

import { ArrowUpRight, Play } from "lucide-react";
import Link from "next/link";

import type { FeedItem } from "@video-feed/db";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDuration } from "@/lib/utils";
import { useVideoPreview } from "@/hooks/useVideoPreview";

export function VideoCard({ item, index }: { item: FeedItem; index: number }) {
  const previewRef = useVideoPreview(Boolean(item.previewUrl));

  return (
    <Link className="block" href={`/videos/${item.slug}`} style={{ animationDelay: `${Math.min(index * 60, 420)}ms` }}>
      <Card className="surface-outline soft-rise group overflow-hidden rounded-[32px] border-white/75 bg-white/74 transition duration-500 hover:-translate-y-2 hover:rotate-[-0.35deg] hover:shadow-[0_28px_60px_rgba(14,32,39,0.14)]">
        <div
          className="relative m-3 aspect-[9/14] overflow-hidden rounded-[24px] bg-slate-100"
          onMouseEnter={() => {
            previewRef.current?.play().catch(() => undefined);
          }}
          onMouseLeave={() => {
            if (previewRef.current) {
              previewRef.current.pause();
              previewRef.current.currentTime = 0;
            }
          }}
        >
          {item.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={item.title}
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.06]"
              loading="lazy"
              src={item.thumbnailUrl}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-300" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/72 via-slate-900/8 to-transparent" />
          {item.previewUrl ? (
            <video
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100"
              loop
              muted
              playsInline
              preload="none"
              ref={previewRef}
              src={item.previewUrl}
            />
          ) : null}
          <div className="absolute inset-x-4 top-4 flex items-center justify-between text-white">
            <Badge className="border-white/25 bg-black/30 text-white">{item.sourceLabel}</Badge>
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/25 backdrop-blur">
              <Play className="ml-0.5 h-4 w-4" />
            </div>
          </div>
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 text-white">
            <div className="max-w-[70%]">
              <div className="quiet-label text-white/72">Reference clip</div>
              <div className="mt-1 line-clamp-2 text-lg font-semibold leading-tight">{item.title}</div>
            </div>
            <Badge className="border-white/25 bg-black/30 text-white">{formatDuration(item.durationMs)}</Badge>
          </div>
        </div>
        <div className="space-y-4 p-5 pt-2">
          <div className="flex flex-wrap gap-2">
            {item.tags.slice(0, 3).map((tag) => (
              <Badge className="bg-white/80" key={tag}>
                #{tag}
              </Badge>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-slate-200/80 pt-3">
            <div>
              <div className="quiet-label">Action</div>
              <div className="mt-1 text-sm font-semibold text-slate-900">Recreate this cut</div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-slate-800 transition group-hover:bg-primary group-hover:text-white">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
