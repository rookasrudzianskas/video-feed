"use client";

import { useState } from "react";

import type { getAdminVideoById } from "@video-feed/db";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { fetchJson } from "@/lib/api";
import { formatRelativeDate } from "@/lib/utils";

type AdminVideo = Awaited<ReturnType<typeof getAdminVideoById>>;

export function VideoEditor({ video }: { video: NonNullable<AdminVideo> }) {
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <Card>
        <CardHeader>
          <CardTitle>Edit Metadata</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4"
            onSubmit={async (event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);

              try {
                await fetchJson(`/api/admin/videos/${video.id}`, {
                  method: "PATCH",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    title: formData.get("title"),
                    description: formData.get("description"),
                    attributionUrl: formData.get("attributionUrl") || null,
                    moderationNotes: formData.get("moderationNotes") || null,
                    tags: String(formData.get("tags") ?? "")
                      .split(",")
                      .map((tag) => tag.trim().toLowerCase())
                      .filter(Boolean),
                  }),
                });
                setMessage("Metadata updated.");
              } catch (error) {
                setMessage(error instanceof Error ? error.message : "Update failed.");
              }
            }}
          >
            <Input defaultValue={video.title} name="title" />
            <Input defaultValue={video.description ?? ""} name="description" />
            <Input defaultValue={video.attributionUrl ?? ""} name="attributionUrl" />
            <Input defaultValue={video.moderationNotes ?? ""} name="moderationNotes" />
            <Input defaultValue={video.tags.map((tag) => tag.tag).join(", ")} name="tags" />
            <Button type="submit">Save</Button>
          </form>
          {message ? <p className="mt-3 text-sm text-slate-600">{message}</p> : null}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="text-sm text-slate-500">Created {formatRelativeDate(video.createdAt)}</div>
          <div className="text-sm text-slate-500">Status {video.status}</div>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={async () => {
                await fetchJson(`/api/admin/videos/${video.id}/publish`, { method: "POST" });
                setMessage("Video published.");
              }}
              type="button"
            >
              Publish
            </Button>
            <Button
              onClick={async () => {
                await fetchJson(`/api/admin/videos/${video.id}/unpublish`, { method: "POST" });
                setMessage("Video unpublished.");
              }}
              type="button"
              variant="secondary"
            >
              Unpublish
            </Button>
            <Button
              onClick={async () => {
                await fetchJson(`/api/admin/videos/${video.id}/rerun`, { method: "POST", body: JSON.stringify({ reason: "manual rerun" }), headers: { "Content-Type": "application/json" } });
                setMessage("Processing re-queued.");
              }}
              type="button"
              variant="secondary"
            >
              Re-run
            </Button>
            <Button
              onClick={async () => {
                await fetchJson(`/api/admin/videos/${video.id}/reject`, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ moderationNotes: "Rejected from admin detail page" }),
                });
                setMessage("Video rejected.");
              }}
              type="button"
              variant="destructive"
            >
              Reject
            </Button>
          </div>
          <div className="space-y-3">
            <div className="text-sm font-medium">Processing Logs</div>
            <div className="max-h-80 space-y-2 overflow-auto rounded-2xl bg-slate-50 p-3">
              {video.processingLogs.map((log) => (
                <div className="rounded-xl bg-white p-3 text-xs" key={log.id}>
                  <div className="font-medium uppercase tracking-[0.14em] text-slate-500">{log.level}</div>
                  <div className="mt-1 text-slate-700">{log.message}</div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
