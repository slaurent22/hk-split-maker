import type { Game } from "../../../lib/game-param.ts";
import type { Config } from "../../../lib/lss.ts";
import { createSplitsXml, isAutosplitIdSubsplit } from "../../../lib/lss.ts";
import { splitsFunctions } from "../../../lib/splits.ts";
import tryParseConfig from "./tryParseConfig.ts";

const OUTDATED_HOLLOWKNIGHT_BUILTINS: Set<string> = new Set([]);
const OUTDATED_SILKSONG_BUILTINS = new Set(["te", "te-891"]);

function currentBuiltinIsOutdated(): boolean {
  const searchParams = new URLSearchParams(globalThis.location.search);
  const builtin = searchParams.get("builtin");
  if (!builtin) {
    return false;
  }
  const game = searchParams.get("game");
  switch (game) {
    case "hollowknight": {
      return OUTDATED_HOLLOWKNIGHT_BUILTINS.has(builtin);
    }
    case "silksong": {
      return OUTDATED_SILKSONG_BUILTINS.has(builtin);
    }
    default: {
      return false;
    }
  }
}

type ValidateAutosplitsResults =
  | {
      message: string;
      success: false;
    }
  | {
      warning?: string;
      success: true;
    };

function validateAutosplits(
  game: Game,
  configObject: Config,
): ValidateAutosplitsResults {
  if (game === "hollowknight") {
    if (!configObject.splits?.length) {
      return {
        message: "For Hollow Knight, you need at least one autosplit.",
        success: false,
      };
    }
  } else if (
    game === "silksong" &&
    (!configObject.splits || configObject.splits.length < 2)
  ) {
    return {
      message:
        "For Silksong, you need at least two autosplits. The first one is the start trigger, and subsequent ones are the segments.",
      success: false,
    };
  }

  const { parseSplitsDefinitions } = splitsFunctions(game);
  const splitDefinitions = parseSplitsDefinitions();

  const undefinedSplitIds = configObject.splits.filter((split) => {
    const { autosplitId } = isAutosplitIdSubsplit(split);
    return !splitDefinitions.has(autosplitId);
  });
  if (undefinedSplitIds.length > 0) {
    return {
      success: true,
      warning: `One or more split ids are unknown. Your file is still downloaded but these autosplits might not work: ${undefinedSplitIds.join(", ")}`,
    };
  }

  if (currentBuiltinIsOutdated()) {
    return {
      success: true,
      warning:
        "This builtin may be outdated. There may be a newer route, or the linked notes might be inconsistent with the splits. Your splits have been generated regardless.",
    };
  }

  return {
    success: true,
  };
}

interface GenerateLSSArgs {
  configInput: string;
  game: Game;
  includeIcons: boolean;
}

type GenerateLSSResult =
  | {
      success: true;
      splits: string;
      warning?: string;
    }
  | {
      success: false;
      error: string;
    };

export default async function generateLss({
  configInput,
  game,
  includeIcons,
}: GenerateLSSArgs): Promise<GenerateLSSResult> {
  // this only checks for JSON validation, not config content
  const configObject = tryParseConfig(configInput);
  if (!configObject) {
    return {
      error:
        "Failed to parse config as JSON. If you manually edited the JSON configuration, check for editor errors.",
      success: false,
    };
  }

  // to generate splits, it's enough to check autosplits,
  // technically any valid JSON that results in an
  // ok validateAutosplitsResult is a valid config
  const validateAutosplitsResult = validateAutosplits(game, configObject);

  if (!validateAutosplitsResult.success) {
    return {
      error: validateAutosplitsResult.message,
      success: false,
    };
  }

  const warningMessage = validateAutosplitsResult.warning;

  try {
    const splits = await createSplitsXml(configObject, game, includeIcons);
    return {
      splits,
      success: true,
      warning: warningMessage,
    };
  } catch (error) {
    console.error(error);
    return {
      error:
        "Failed to create splits. The error has been logged to console.error",
      success: false,
    };
  }
}
