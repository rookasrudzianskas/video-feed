import { ensureVideoIndex } from "./client";

export async function removeVideoDocument(videoId: string) {
  const index = await ensureVideoIndex();
  await index.deleteDocument(videoId);
}
