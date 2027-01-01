import { readdir } from "node:fs/promises";
// import type { Game } from "../src/lib/game-param.ts";
import { convertConfig2 } from "./convert-config.ts";

// async function convertFolder(folder: string, game: Game): Promise<Array<void>> {
//   const files = await readdir(folder);
//   return Promise.all(
//     files.map((file) => {
//       const path = `${folder}/${file}`;
//       return convertConfig(path, game);
//     }),
//   );
// }

async function convertFolder2(folder: string): Promise<Array<void>> {
  const files = await readdir(folder);
  return Promise.all(
    files.map((file) => {
      const path = `${folder}/${file}`;
      return convertConfig2(path);
    }),
  );
}

const CATEGORY_FOLDERS = {
  HOLLOWKNIGHT: "./src/asset/hollowknight/categories",
  SILKSONG: "./src/asset/silksong/categories",
};

async function main(): Promise<void> {
  await Promise.all([
    convertFolder2(CATEGORY_FOLDERS.HOLLOWKNIGHT),
    convertFolder2(CATEGORY_FOLDERS.SILKSONG),
  ]);
}

await main();
