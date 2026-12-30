/** biome-ignore-all lint/nursery/useExplicitType: I can't be bothered */
import { registerHooks } from "node:module";
import type { Game } from "../src/lib/game-param.ts";
import { readJSON, writeJSON } from "./utils.ts";

interface OldConfig {
  categoryName: string;
  customVariables?: Record<string, string>;
  endingSplit?: {
    name?: string;
    icon?: string;
  };
  endTriggeringAutosplit?: boolean;
  gameName: string;
  icons?: Record<string, string | Array<string>>;
  names?: Record<string, string | Array<string>>;
  offset?: string;
  ordered?: boolean;
  pauseOnFileSelect?: boolean;
  pauseOnMainMenu?: boolean;
  splitIds: Array<string>;
  startTriggeringAutosplit?: string;
  variables?: Record<string, string>;
}

interface ConfigV1 {
  categoryName: string;
  customVariables?: Record<string, string>;
  endingSplit?: {
    name?: string;
    icon?: string;
  };
  endTriggeringAutosplit?: boolean;
  gameName: string;
  offset?: string;
  ordered?: boolean;
  pauseOnFileSelect?: boolean;
  pauseOnMainMenu?: boolean;
  splits: Array<{
    icon?: string;
    name?: string;
    splitId: string;
  }>;
  startTriggeringAutosplit?: string;
  variables?: Record<string, string>;
}

// the app code imports icons, which Node can't load, so stub them out
registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith(".png")) {
      return {
        format: "module",
        shortCircuit: true,
        source: 'export default "";',
      };
    }
    return nextLoad(url, context);
  },
});

// imported dynamically so that the hook above is registered first
const { SUB_SPLIT_RE } = await import("../src/lib/lss.ts");

interface GetSplitsWithCustomConfigOptions {
  config: Partial<OldConfig>;
  game: Game;
}

interface SplitWithCustomConfig {
  icon?: string;
  name?: string;
  splitId: string;
}

type SplitId = string;

function getAutosplitId(splitId: string): string {
  let autosplitId = splitId;
  const splitIdMatch = SUB_SPLIT_RE.exec(splitId);
  if (splitIdMatch?.groups?.name) {
    autosplitId = splitIdMatch.groups.name;
  }
  return autosplitId;
}

function withIcon({
  name,
  icon,
  splitId,
}: {
  name?: string;
  icon?: string;
  splitId: string;
}): {
  name?: string;
  icon?: string;
  splitId: string;
} {
  // a bare "%s" is just the default name: it only held a place in the old arrays
  const override = name === "%s" ? undefined : name;
  if (getAutosplitId(splitId) === icon) {
    return { name: override, splitId };
  }
  return { icon, name: override, splitId };
}

function getSplitsWithCustomConfig({
  config,
  game,
}: GetSplitsWithCustomConfigOptions): Array<SplitWithCustomConfig> {
  const splitIds = config.splitIds;
  const names = config.names;
  const icons = config.icons;

  if (!splitIds || splitIds.length === 0) {
    return [];
  }
  // no names or icons to map, just type conversion
  if (
    (!names || Object.keys(names).length === 0) &&
    (!icons || Object.keys(icons).length === 0)
  ) {
    return splitIds.map((s) => ({
      splitId: s,
    }));
  }

  const splitOccurrenceMap = new Map<SplitId, number>();

  const result: Array<SplitWithCustomConfig> = [];

  for (const [index, splitId] of splitIds.entries()) {
    if (game === "silksong" && index === 0) {
      // for silksong, first autosplit is the start trigger and has no segment
      // skip custom configs entirely
      result.push({ splitId });
      continue;
    }

    const autosplitId = getAutosplitId(splitId);

    let splitName: string | undefined;
    let splitIcon: string | undefined;

    const nameConfig = names?.[autosplitId];
    const iconConfig = icons?.[autosplitId];

    if (!(nameConfig || iconConfig)) {
      // no custom config for this splitId
      result.push({ splitId });
      continue;
    }

    const skipNameOccurenceCheck = typeof nameConfig === "string";
    const skipIconOccurenceCheck = typeof iconConfig === "string";

    if (skipNameOccurenceCheck) {
      // all occurences of splitId should have this name
      splitName = nameConfig;
    }
    if (skipIconOccurenceCheck) {
      // all occurences of splitId should have this icon
      splitIcon = iconConfig;
    }

    if (skipNameOccurenceCheck && skipIconOccurenceCheck) {
      result.push(
        withIcon({
          icon: splitIcon,
          name: splitName,
          splitId,
        }),
      );
      continue;
    }

    const occurrenceIndex = splitOccurrenceMap.get(autosplitId);

    if (nameConfig && !skipNameOccurenceCheck) {
      const nameIndex = occurrenceIndex ?? 0;
      const name =
        nameConfig.length - 1 < nameIndex ? undefined : nameConfig[nameIndex];
      if (name && typeof name === "string") {
        splitName = name;
      }
    }

    if (iconConfig && !skipIconOccurenceCheck) {
      const iconIndex = occurrenceIndex ?? 0;
      const icon =
        iconConfig.length - 1 < iconIndex ? undefined : iconConfig[iconIndex];
      if (icon && typeof icon === "string") {
        splitIcon = icon;
      }
    }

    result.push(
      withIcon({
        icon: splitIcon,
        name: splitName,
        splitId,
      }),
    );
    splitOccurrenceMap.set(
      autosplitId,
      occurrenceIndex ? occurrenceIndex + 1 : 1,
    );
  }

  return result;
}

export async function convertConfig(path: string, game: Game): Promise<void> {
  const config = (await readJSON(path)) as Partial<OldConfig>;
  if (!config) {
    console.error(`Failed to read from ${path}`);
    process.exit(1);
  }

  const newSplits = getSplitsWithCustomConfig({ config, game });
  const newConfig: Record<string, unknown> = {};

  delete config.names;
  delete config.icons;

  // to keep the same relative order of keys
  for (const [key, value] of Object.entries(config)) {
    if (key === "splitIds") {
      newConfig.splits = newSplits;
    } else {
      newConfig[key] = value;
    }
  }

  await writeJSON(path, newConfig);
}

export async function convertConfig2(path: string): Promise<void> {
  const config = (await readJSON(path)) as Partial<ConfigV1>;
  if (!config) {
    console.error(`Failed to read from ${path}`);
    process.exit(1);
  }
  const newConfig: Record<string, unknown> = {};
  const newSplits = config.splits
    ? config.splits.map(({ splitId, ...rest }) => ({ id: splitId, ...rest }))
    : config.splits;
  // to keep the same relative order of keys
  for (const [key, value] of Object.entries(config)) {
    if (key === "splits") {
      newConfig.splits = newSplits;
    } else {
      newConfig[key] = value;
    }
  }

  await writeJSON(path, newConfig);
}

// async function main(): Promise<void> {
//   const [path, game] = process.argv.slice(2);
//   if (!path) {
//     console.error(
//       "Usage: convert-config.ts <file.json> [hollowknight|silksong]",
//     );
//     process.exit(1);
//   }
//   if (!["hollowknight", "silksong"].includes(game)) {
//     console.error(
//       "Usage: convert-config.ts <file.json> [hollowknight|silksong]",
//     );
//     process.exit(1);
//   }

//   await convertConfig(path, game as Game);
// }

// await main();
