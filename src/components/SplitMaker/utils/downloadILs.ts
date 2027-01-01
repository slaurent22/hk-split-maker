import { strToU8 } from "fflate";
import saveAs from "file-saver";
import type { Game } from "../../../lib/game-param.ts";
import type { Config } from "../../../lib/lss.ts";
import { createILPack } from "../../../lib/lss.ts";
import zipAsync from "../../../lib/zip-async.ts";

interface DownloadILsArgs {
  config: Config;
  game: Game;
  includeIcons: boolean;
}

export default async function downloadILs({
  config,
  game,
  includeIcons,
}: DownloadILsArgs): Promise<boolean> {
  try {
    const { files, zipName } = await createILPack(config, game, includeIcons);

    const zipContents: Record<string, Uint8Array> = {};
    for (const { name, content } of files) {
      zipContents[name] = strToU8(content);
    }

    const zippedData = await zipAsync(zipContents);

    saveAs(new Blob([zippedData]), zipName);

    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}
