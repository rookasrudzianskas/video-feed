import Link from "next/link";

import type { getAdminVideos } from "@video-feed/db";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableCell, TableHead } from "@/components/ui/table";
import { formatRelativeDate } from "@/lib/utils";

type AdminVideosResult = Awaited<ReturnType<typeof getAdminVideos>>;

export function ReviewTable({ result }: { result: AdminVideosResult }) {
  return (
    <Card>
      <CardContent className="overflow-x-auto p-0">
        <Table>
          <thead>
            <tr>
              <TableHead>Video</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Published</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Created</TableHead>
            </tr>
          </thead>
          <tbody>
            {result.items.map((video) => (
              <tr key={video.id}>
                <TableCell>
                  <Link className="font-medium text-slate-900 hover:underline" href={`/admin/videos/${video.id}`}>
                    {video.title}
                  </Link>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {video.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag.id}>#{tag.tag}</Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>{video.status}</TableCell>
                <TableCell>{video.published ? "Yes" : "No"}</TableCell>
                <TableCell>{video.sourceType}</TableCell>
                <TableCell>{formatRelativeDate(video.createdAt)}</TableCell>
              </tr>
            ))}
          </tbody>
        </Table>
      </CardContent>
    </Card>
  );
}
