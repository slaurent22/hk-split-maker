import type { Game } from "../../../lib/game-param";
import { createSplitsXml } from "../../../lib/lss";
import tryParseConfig from "./tryParseConfig";
import validateAutosplits from "./validateAutosplits";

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
