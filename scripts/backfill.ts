import { recomputeTrendingScores } from "@video-feed/db";

async function main() {
  await recomputeTrendingScores();
  console.log("Recomputed trending scores.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
