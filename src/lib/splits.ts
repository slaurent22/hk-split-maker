import memoize from "memoize";
import HKIcons from "../asset/hollowknight/icons/icons.ts";
import HKSplits from "../asset/hollowknight/splits.json";
import SSIcons from "../asset/silksong/icons/icons.ts";
import SSSplits from "../asset/silksong/splits.json";
import type { Game } from "../lib/game-param.ts";
import { getNameAndGroup as hkGetNameAndGroup } from "./hollowknight-splits.ts";
import { getNameAndGroup as ssGetNameAndGroup } from "./silksong-splits.ts";
import type { SplitDefinition } from "./splits-shared.ts";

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
  options: Array<{
    group: string;
    label: string;
    name: string;
    tooltip: string;
    value: string;
  }>;
}

function getSelectOptionGroups(
  splitDefinitions: Map<string, SplitDefinition>,
): Array<SelectOptionGroup> {
  const groupedSplits = getGroupedSplitDefinitions(splitDefinitions);
  return [...groupedSplits].map(([groupName, splitDefs]) =>
    Object.freeze({
      label: groupName,
      options: splitDefs.map((split) => ({
        group: split.group,
        label: split.description,
        name: split.name,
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

interface SplitsJSONEntry {
  description: string;
  key: string;
  tooltip: string;
}
function parseSplitsDefinitions(
  splits: Array<SplitsJSONEntry>,
  getNameAndGroup: (
    entry: Pick<SplitDefinition, "description" | "id">,
  ) => [name: string, group: string],
): Map<string, SplitDefinition> {
  const splitDefinitions = new Map<string, SplitDefinition>();
  for (const { description, key, tooltip } of splits) {
    const id = key;
    const [name, group] = getNameAndGroup({ description, id });
    splitDefinitions.set(id, {
      description,
      group,
      id,
      name,
      tooltip: tooltip.replace("\\n", ".\n"),
    });
  }

  return splitDefinitions;
}

export const hkParseSplitsDefinitions = memoize(() =>
  parseSplitsDefinitions(HKSplits, hkGetNameAndGroup),
);
export const ssParseSplitsDefinitions = memoize(() =>
  parseSplitsDefinitions(SSSplits, ssGetNameAndGroup),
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
