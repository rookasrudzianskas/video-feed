import { syncAllVideosToSearch } from "@video-feed/search";

async function main() {
  await syncAllVideosToSearch();
  console.log("Reindexed all videos into Meilisearch.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
