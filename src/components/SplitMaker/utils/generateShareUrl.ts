import type { SetURLSearchParams } from "react-router-dom";
import type { ModalAPI } from "../../../hooks/useModal.tsx";
import type { Game } from "../../../lib/game-param.ts";
import tryParseConfig from "./tryParseConfig.ts";

interface GenerateShareUrlOptions {
  configInput: string;
  game: Game;
  modalAPI: ModalAPI;
  setSearchParams: SetURLSearchParams;
}

export default function generateShareUrl({
  configInput,
  game,
  modalAPI,
  setSearchParams,
}: GenerateShareUrlOptions): void {
  modalAPI.showConfirm({
    confirmLabel: "Proceed",
    message:
      "This will create a disgusting URL. Only use for custom configurations. Proceed?",
    onConfirm: (): void => {
      const parsedConfig = tryParseConfig(configInput);
      if (!parsedConfig) {
        modalAPI.showError({
          message: "Failed to parse config as JSON",
          title: "Invalid JSON",
        });
        return;
      }
      const condensed = JSON.stringify(parsedConfig);
      // biome-ignore assist/source/useSortedKeys: search params order
      setSearchParams({
        game,
        config: btoa(condensed),
      });
      modalAPI.showInfo({
        message: "Copy the URL from your browser's URL bar!",
        title: "Share URL Ready",
      });
    },
    title: "Share Custom Configuration",
  });
}
