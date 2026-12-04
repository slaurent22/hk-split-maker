import { genFilesHK } from "./gen-files-hk.ts";
import { genFilesSS } from "./gen-files-ss.ts";

async function main(): Promise<void> {
  await Promise.all([genFilesHK(), genFilesSS()]);
}

await main();
