import type { Game } from "../../../lib/game-param";
import type { Config } from "../../../lib/lss";
import { SUB_SPLIT_RE } from "../../../lib/lss";
import type { SplitDefinition } from "../../../lib/splits-shared";

interface GetSplitNameWithDefinitionOptions {
  definition: SplitDefinition | undefined;
  name: string | undefined;
}

function getSplitNameWithDefinition({
  name,
  definition,
}: GetSplitNameWithDefinitionOptions): string | undefined {
  if (name?.includes("%s")) {
    if (name === "%s") {
      return undefined;
    }
    return definition ? name.replaceAll("%s", definition.name) : name;
  }
  return name;
}

interface GetSplitsWithCustomConfigOptions {
  config: Partial<Config>;
  game: Game;
  splitDefinitions: Map<string, SplitDefinition>;
}

export interface SplitWithCustomConfig {
  icon?: string;
  name?: string;
  splitId: string;
}

type SplitId = string;

export default function getSplitsWithCustomConfig({
  config,
  game,
  splitDefinitions,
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

    let autosplitId = splitId;
    const splitIdMatch = SUB_SPLIT_RE.exec(splitId);
    if (splitIdMatch?.groups?.name) {
      // subsplit check, if it doesn't take this path
      // it's either not a subsplit, or it's a subsplit that we don't know
      autosplitId = splitIdMatch.groups.name;
    }

    const definition = splitDefinitions.get(autosplitId);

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
      result.push({
        icon: splitIcon,
        name: getSplitNameWithDefinition({ definition, name: splitName }),
        splitId,
      });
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

    result.push({
      icon: splitIcon,
      name: getSplitNameWithDefinition({ definition, name: splitName }),
      splitId,
    });
    splitOccurrenceMap.set(
      autosplitId,
      occurrenceIndex ? occurrenceIndex + 1 : 1,
    );
  }

  return result;
}
