import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import type { ModalAPI } from "../../../hooks/useModal.tsx";
import type { Game } from "../../../lib/game-param.ts";
import type { Config } from "../../../lib/lss.ts";
import { importSplitsXml } from "../../../lib/lss.ts";
import { stringifyConfig } from "./stringifyConfig.ts";

interface OnImportOptions {
  game: Game;
  modalAPI: ModalAPI;
  setConfigInput: Dispatch<SetStateAction<string>>;
}

function pauseOnMainMenuMissing(game: Game, config: Config): boolean {
  if (game === "hollowknight") {
    return config.pauseOnMainMenu === undefined;
  }
  return config.pauseOnFileSelect === undefined;
}

export default function onImportGenerator({
  game,
  modalAPI,
  setConfigInput,
}: OnImportOptions) {
  return (ce: ChangeEvent<HTMLInputElement>): void => {
    // file select
    if (!ce.target.files) {
      return;
    }
    const file = ce.target.files[0];
    const reader = new FileReader();
    reader.onload = (pe: ProgressEvent<FileReader>): void => {
      const fileContents = pe.target?.result;
      if (typeof fileContents === "string") {
        try {
          const jsonConfig = importSplitsXml(fileContents, game);
          if (pauseOnMainMenuMissing(game, jsonConfig)) {
            modalAPI.showConfirm({
              cancelLabel: "No",
              confirmLabel: "Yes",
              message:
                "Would you like to enable the pause on main menu setting?",
              onCancel: () => {
                setConfigInput(stringifyConfig(jsonConfig));
                modalAPI.closeModal();
              },
              onConfirm: () => {
                if (game === "hollowknight") {
                  jsonConfig.pauseOnMainMenu = true;
                } else {
                  jsonConfig.pauseOnFileSelect = true;
                }
                setConfigInput(stringifyConfig(jsonConfig));
                modalAPI.closeModal();
              },
              title: "Pause on Main Menu Missing",
            });
          } else {
            setConfigInput(stringifyConfig(jsonConfig));
          }
        } catch (e) {
          console.error(e);
          modalAPI.showError({
            message:
              "Failed to import splits. The error has been logged to console.error",
            title: "Import Failed",
          });
        }
      }
    };
    reader.readAsText(file);
  };
}
