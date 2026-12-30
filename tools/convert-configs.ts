import { readdir } from "node:fs/promises";
import type { Game } from "../src/lib/game-param.ts";
import { convertConfig } from "./convert-config";

async function convertFolder(folder: string, game: Game): Promise<Array<void>> {
  const files = await readdir(folder);
  return Promise.all(
    files.map((file) => {
      const path = `${folder}/${file}`;
      return convertConfig(path, game);
    }),
  );
}

const CATEGORY_FOLDERS = {
  HOLLOWKNIGHT: "./src/asset/hollowknight/categories",
  SILKSONG: "./src/asset/silksong/categories",
};

async function main(): Promise<void> {
  await Promise.all([
    convertFolder(CATEGORY_FOLDERS.HOLLOWKNIGHT, "hollowknight"),
    convertFolder(CATEGORY_FOLDERS.SILKSONG, "silksong"),
  ]);
}

await main();
