export function getOffset(page: number, limit: number): number {
  return Math.max(0, (page - 1) * limit);
}
