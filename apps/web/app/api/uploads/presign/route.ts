import path from "node:path";

import { getSignedUploadUrl } from "@video-feed/storage";
import { PresignUploadBodySchema, jsonError } from "@video-feed/shared";

import { requireApiRole } from "@/lib/auth";
import { parseJsonBody } from "@/lib/api";

function getRawUploadStorageKey(filename: string): string {
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const extension = path.extname(filename).replace(".", "").toLowerCase() || "mp4";
  const uploadId = crypto.randomUUID();
  return `raw/upload/${yyyy}/${mm}/${uploadId}/original.${extension}`;
}

export async function POST(request: Request) {
  const authResult = await requireApiRole("EDITOR");
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const body = await parseJsonBody(request, PresignUploadBodySchema);
    const presigned = await getSignedUploadUrl(getRawUploadStorageKey(body.filename), body.contentType);

    return Response.json({
      uploadUrl: presigned.uploadUrl,
      storageKey: presigned.storageKey,
      publicUrl: null,
    });
  } catch (error) {
    return jsonError("BAD_REQUEST", error instanceof Error ? error.message : "Invalid upload request", 400);
  }
}
