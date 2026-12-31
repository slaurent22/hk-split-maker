import type { Dispatch, SetStateAction } from "react";
import type { ModalAPI } from "../../../hooks/useModal";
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
  showError: ModalAPI["showError"];
}

export default function loadBuiltin({
  builtin,
  categories,
  game,
  setConfigInput,
  setConfigInputIsLoading,
  setShareButtonDisabled,
  showError,
}: LoadBuiltinOptions): (() => void) | undefined {
  if (!(builtin && getCategoryDefinition(categories, builtin))) {
    return;
  }

  let cancelled = false;
  setConfigInputIsLoading(true);
  setShareButtonDisabled(true);

  getCategoryConfigJSON(builtin, game)
    .then((json) => {
      if (!cancelled) {
        setConfigInput(json);
      }
    })
    .catch((error: unknown) => {
      if (cancelled) {
        return;
      }
      console.error(error);
      showError({
        message: `Failed to load builtin ${builtin}. The error has been logged to the console.`,
        title: "Failed to Load",
      });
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
