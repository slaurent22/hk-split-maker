import type { Game } from "../../../lib/game-param";
import type { Config } from "../../../lib/lss";
import { isAutosplitIdSubsplit } from "../../../lib/lss";
import { splitsFunctions } from "../../../lib/splits";

type ValidateAutosplitsResults =
  | {
      message: string;
      success: false;
    }
  | {
      warning?: string;
      success: true;
    };

export default function validateAutosplits(
  game: Game,
  configObject: Config,
): ValidateAutosplitsResults {
  if (game === "hollowknight") {
    if (!configObject.splitIds?.length) {
      return {
        message: "For Hollow Knight, you need at least one autosplit.",
        success: false,
      };
    }
  } else if (
    game === "silksong" &&
    (!configObject.splitIds || configObject.splitIds.length < 2)
  ) {
    return {
      message:
        "For Silksong, you need at least two autosplits. The first one is the start trigger, and subsequent ones are the segments.",
      success: false,
    };
  }

  const { parseSplitsDefinitions } = splitsFunctions(game);
  const splitDefinitions = parseSplitsDefinitions();

  const undefinedSplitIds = configObject.splitIds.filter((splitId) => {
    const { autosplitId } = isAutosplitIdSubsplit(splitId);
    return !splitDefinitions.has(autosplitId);
  });
  if (undefinedSplitIds.length > 0) {
    return {
      success: true,
      warning: `One or more split ids are unknown. Your file is still downloaded but these autosplits might not work: ${undefinedSplitIds.join(", ")}`,
    };
  }

  return {
    success: true,
  };
}
