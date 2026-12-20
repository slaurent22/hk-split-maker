import type { Dispatch, SetStateAction } from "react";
import type { CategoryDirectory } from "../../../lib/categories";
import { getCategoryConfigJSON } from "../../../lib/categories";
import type { Game } from "../../../lib/game-param";
import getCategoryDefinition from "./getCategoryDefinition";

interface LoadBuiltinOptions {
  builtin: string | undefined;
  categories: CategoryDirectory;
  game: Game;
  setConfigInput: Dispatch<SetStateAction<string>>;
  setConfigInputIsLoading: Dispatch<SetStateAction<boolean>>;
  setShareButtonDisabled: Dispatch<SetStateAction<boolean>>;
}

export default function loadBuiltin({
  builtin,
  categories,
  game,
  setConfigInput,
  setConfigInputIsLoading,
  setShareButtonDisabled,
}: LoadBuiltinOptions): (() => void) | undefined {
  if (!(builtin && getCategoryDefinition(categories, builtin))) {
    return;
  }

  let cancelled = false;
  setConfigInputIsLoading(true);
  setShareButtonDisabled(true);

  // biome-ignore lint/nursery/noFloatingPromises: intentional
  getCategoryConfigJSON(builtin, game)
    .then((json) => {
      if (!cancelled) {
        setConfigInput(json);
      }
    })
    .finally(() => {
      if (!cancelled) {
        setConfigInputIsLoading(false);
      }
    });

  return (): void => {
    cancelled = true;
    setConfigInputIsLoading(false);
  };
}
