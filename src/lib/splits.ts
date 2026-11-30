import memoize from "memoize";
import HKIcons from "../asset/hollowknight/icons/icons";
import SSIcons from "../asset/silksong/icons/icons";
import type { Game } from "../lib/game-param";
import { parseSplitsDefinitions as hkParseSplitsDefinitions } from "./hollowknight-splits";
import { parseSplitsDefinitions as ssParseSplitsDefinitions } from "./silksong-splits";
import type { SplitDefinition } from "./splits-shared";

function getIconURLs(icons: Record<string, string>): Map<string, string> {
  const result = new Map<string, string>();
  for (const [key, url] of Object.entries(icons)) {
    result.set(key, url);
  }
  return result;
}

const hkGetIconURLs = memoize((): Map<string, string> => getIconURLs(HKIcons));
const ssGetIconURLs = memoize((): Map<string, string> => getIconURLs(SSIcons));

function getGroupedSplitDefinitions(
  splitDefinitions: Map<string, SplitDefinition>,
): Map<string, Array<SplitDefinition>> {
  const groupedSplitDefinitions = new Map<string, Array<SplitDefinition>>();
  for (const split of splitDefinitions.values()) {
    if (!groupedSplitDefinitions.has(split.group)) {
      groupedSplitDefinitions.set(split.group, []);
    }
    const group = groupedSplitDefinitions.get(
      split.group,
    ) as Array<SplitDefinition>;
    group.push(split);
  }
  return groupedSplitDefinitions;
}

interface SelectOptionGroup {
  label: string;
  options: Array<{ value: string; label: string; tooltip: string }>;
}

function getSelectOptionGroups(
  splitDefinitions: Map<string, SplitDefinition>,
): Array<SelectOptionGroup> {
  const groupedSplits = getGroupedSplitDefinitions(splitDefinitions);
  return [...groupedSplits].map(([groupName, splitDefs]) =>
    Object.freeze({
      label: groupName,
      options: splitDefs.map((split) => ({
        label: split.description,
        tooltip: split.tooltip,
        value: split.id,
      })),
    }),
  );
}

const hkGetSelectOptionGroups = memoize(() =>
  getSelectOptionGroups(hkParseSplitsDefinitions()),
);
const ssGetSelectOptionGroups = memoize(() =>
  getSelectOptionGroups(ssParseSplitsDefinitions()),
);

export interface SplitsFunctions {
  getIconURLs: () => Map<string, string>;
  getSelectOptionGroups: () => Array<SelectOptionGroup>;
  parseSplitsDefinitions: () => Map<string, SplitDefinition>;
}

export function splitsFunctions(game: Game): SplitsFunctions {
  switch (game) {
    case "hollowknight":
      return {
        getIconURLs: hkGetIconURLs,
        getSelectOptionGroups: hkGetSelectOptionGroups,
        parseSplitsDefinitions: hkParseSplitsDefinitions,
      };
    case "silksong":
      return {
        getIconURLs: ssGetIconURLs,
        getSelectOptionGroups: ssGetSelectOptionGroups,
        parseSplitsDefinitions: ssParseSplitsDefinitions,
      };
    default:
      throw new Error(`invalid game ${game}`);
  }
}
