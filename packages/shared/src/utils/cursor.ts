import { FeedCursorSchema, type FeedCursor } from "../zod/feed";

function toBase64(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function fromBase64(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}

export function encodeFeedCursor(cursor: FeedCursor): string {
  return toBase64(JSON.stringify(cursor));
}

export function decodeFeedCursor(cursor: string): FeedCursor {
  const decoded = fromBase64(cursor);
  return FeedCursorSchema.parse(JSON.parse(decoded));
}
