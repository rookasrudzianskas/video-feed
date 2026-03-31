export type TrendingInputs = {
  views: number;
  detailOpens: number;
  saves: number;
  recreateClicks: number;
  publishedAt?: Date | null;
  now?: Date;
};

export function computeTrendingScore({
  views,
  detailOpens,
  saves,
  recreateClicks,
  publishedAt,
  now = new Date(),
}: TrendingInputs): number {
  const ageHours = publishedAt ? Math.max(0, (now.getTime() - publishedAt.getTime()) / 3_600_000) : 0;
  const score = views * 1 + detailOpens * 1.5 + saves * 3 + recreateClicks * 5 - ageHours * 0.2;
  return Number(score.toFixed(2));
}
