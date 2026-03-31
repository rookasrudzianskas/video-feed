import { prisma } from "@video-feed/db";
import { slugify, computeTrendingScore } from "@video-feed/shared";

const sampleTags = [
  ["ugc", "hook", "beauty"],
  ["fitness", "routine", "vertical"],
  ["fashion", "styling", "haul"],
  ["food", "recipe", "closeup"],
  ["saas", "demo", "landing"],
];

const titles = [
  "Fast Hook Product Demo",
  "Three Scene Morning Routine",
  "Creator Testimonial Sequence",
  "Punchy Before And After Edit",
  "Voiceover Style Breakdown",
  "Trend Remix With Product Focus",
  "Studio Lighting Reference",
  "Natural Light Outfit Reel",
  "Kitchen Counter Recipe Loop",
  "Minimal SaaS Walkthrough",
];

function buildVideo(index: number) {
  const titleBase = titles[index % titles.length] ?? "Reference Video";
  const title = `${titleBase} ${index + 1}`;
  const slug = `${slugify(title)}-${index + 1}`;
  const tagGroup = sampleTags[index % sampleTags.length] ?? ["ugc", "reference"];
  const publishedAt = new Date(Date.now() - index * 3_600_000);
  const sourceType = (index % 5 === 0 ? "PROVIDER" : "UPLOAD") as const;
  const aspectRatioBucket = (index % 4 === 0 ? "LANDSCAPE" : index % 3 === 0 ? "SQUARE" : "PORTRAIT") as const;

  const views = BigInt(100 + index * 12);
  const detailOpens = BigInt(40 + index * 6);
  const saves = BigInt(20 + index * 3);
  const recreateClicks = BigInt(10 + index * 2);

  return {
    slug,
    title,
    description: `Seeded example record for ${title}. This fixture is metadata-first and can be replaced by real uploaded media during local development.`,
    sourceType,
    sourceName: sourceType === "PROVIDER" ? "Partner Library" : "Internal Upload",
    licenseType: sourceType === "PROVIDER" ? "PARTNER_PROVIDED" : "OWNED",
    durationMs: 8_000 + index * 700,
    width: aspectRatioBucket === "LANDSCAPE" ? 1920 : aspectRatioBucket === "SQUARE" ? 1080 : 1080,
    height: aspectRatioBucket === "LANDSCAPE" ? 1080 : aspectRatioBucket === "SQUARE" ? 1080 : 1920,
    fps: 30,
    aspectRatio: aspectRatioBucket === "LANDSCAPE" ? 16 / 9 : aspectRatioBucket === "SQUARE" ? 1 : 9 / 16,
    aspectRatioBucket,
    mimeType: "video/mp4",
    storageKeyOriginal: `raw/upload/2026/03/${slug}/original.mp4`,
    storageKeyMaster: `processed/${slug}/master.mp4`,
    storageKeyThumbnail: `processed/${slug}/thumb.webp`,
    storageKeyPoster: `processed/${slug}/poster.jpg`,
    storageKeyPreview: `processed/${slug}/preview.mp4`,
    published: true,
    publishedAt,
    visibility: "PUBLIC",
    status: "READY",
    trendingScore: computeTrendingScore({
      views: Number(views),
      detailOpens: Number(detailOpens),
      saves: Number(saves),
      recreateClicks: Number(recreateClicks),
      publishedAt,
    }),
    tags: tagGroup,
    metrics: {
      views,
      detailOpens,
      saves,
      recreateClicks,
    },
  };
}

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL_ALLOWLIST ?? "admin@example.com").split(",")[0]?.trim() || "admin@example.com";

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: "ADMIN",
      name: "Admin User",
    },
    create: {
      email: adminEmail,
      name: "Admin User",
      role: "ADMIN",
    },
  });

  const records = Array.from({ length: 60 }, (_, index) => buildVideo(index));

  for (const record of records) {
    await prisma.video.upsert({
      where: { slug: record.slug },
      update: {
        title: record.title,
        description: record.description,
        sourceType: record.sourceType,
        sourceName: record.sourceName,
        licenseType: record.licenseType,
        durationMs: record.durationMs,
        width: record.width,
        height: record.height,
        fps: record.fps,
        aspectRatio: record.aspectRatio,
        aspectRatioBucket: record.aspectRatioBucket,
        mimeType: record.mimeType,
        storageKeyOriginal: record.storageKeyOriginal,
        storageKeyMaster: record.storageKeyMaster,
        storageKeyThumbnail: record.storageKeyThumbnail,
        storageKeyPoster: record.storageKeyPoster,
        storageKeyPreview: record.storageKeyPreview,
        published: record.published,
        publishedAt: record.publishedAt,
        visibility: record.visibility,
        status: record.status,
        trendingScore: record.trendingScore,
        uploadedById: adminUser.id,
      },
      create: {
        slug: record.slug,
        title: record.title,
        description: record.description,
        sourceType: record.sourceType,
        sourceName: record.sourceName,
        licenseType: record.licenseType,
        durationMs: record.durationMs,
        width: record.width,
        height: record.height,
        fps: record.fps,
        aspectRatio: record.aspectRatio,
        aspectRatioBucket: record.aspectRatioBucket,
        mimeType: record.mimeType,
        storageKeyOriginal: record.storageKeyOriginal,
        storageKeyMaster: record.storageKeyMaster,
        storageKeyThumbnail: record.storageKeyThumbnail,
        storageKeyPoster: record.storageKeyPoster,
        storageKeyPreview: record.storageKeyPreview,
        published: record.published,
        publishedAt: record.publishedAt,
        visibility: record.visibility,
        status: record.status,
        trendingScore: record.trendingScore,
        uploadedById: adminUser.id,
      },
    });

    const video = await prisma.video.findUniqueOrThrow({
      where: { slug: record.slug },
      select: { id: true },
    });

    await prisma.videoMetrics.upsert({
      where: { videoId: video.id },
      update: record.metrics,
      create: {
        videoId: video.id,
        ...record.metrics,
      },
    });

    await prisma.videoTag.deleteMany({
      where: { videoId: video.id },
    });

    await prisma.videoTag.createMany({
      data: record.tags.map((tag) => ({
        videoId: video.id,
        tag,
        normalizedTag: tag,
      })),
      skipDuplicates: true,
    });
  }

  const collection = await prisma.collection.upsert({
    where: { slug: "launch-campaigns" },
    update: {
      name: "Launch Campaigns",
      description: "Seeded collection of launch-ready short-form references.",
      published: true,
    },
    create: {
      name: "Launch Campaigns",
      slug: "launch-campaigns",
      description: "Seeded collection of launch-ready short-form references.",
      published: true,
    },
  });

  const firstVideos = await prisma.video.findMany({
    where: { published: true },
    select: { id: true },
    take: 12,
    orderBy: { publishedAt: "desc" },
  });

  for (const [position, video] of firstVideos.entries()) {
    await prisma.collectionVideo.upsert({
      where: {
        collectionId_videoId: {
          collectionId: collection.id,
          videoId: video.id,
        },
      },
      update: { position },
      create: {
        collectionId: collection.id,
        videoId: video.id,
        position,
      },
    });
  }

  console.log(`Seeded admin user ${adminEmail}, ${records.length} videos, and collection ${collection.slug}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
