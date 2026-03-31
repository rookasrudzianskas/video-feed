import { prisma } from "../client";

export async function upsertCollection(input: {
  id?: string;
  name: string;
  slug: string;
  description?: string;
  published?: boolean;
  coverVideoId?: string | null;
}) {
  if (input.id) {
    return prisma.collection.update({
      where: { id: input.id },
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description,
        published: input.published,
        coverVideoId: input.coverVideoId,
      },
    });
  }

  return prisma.collection.create({
    data: {
      name: input.name,
      slug: input.slug,
      description: input.description,
      published: input.published ?? false,
      coverVideoId: input.coverVideoId,
    },
  });
}

export async function deleteCollection(id: string) {
  return prisma.collection.delete({
    where: { id },
  });
}

export async function addVideoToCollection(collectionId: string, videoId: string, position = 0) {
  return prisma.collectionVideo.upsert({
    where: {
      collectionId_videoId: {
        collectionId,
        videoId,
      },
    },
    create: {
      collectionId,
      videoId,
      position,
    },
    update: {
      position,
    },
  });
}

export async function removeVideoFromCollection(collectionId: string, videoId: string) {
  return prisma.collectionVideo.delete({
    where: {
      collectionId_videoId: {
        collectionId,
        videoId,
      },
    },
  });
}
