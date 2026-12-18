import { strToU8 } from "fflate";
import saveAs from "file-saver";
import JSON5 from "json5";
import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import type { SetURLSearchParams } from "react-router-dom";
import HKCategoryAnyPercent from "../../asset/hollowknight/categories/any.json";
import SSCategoryAnyPercent from "../../asset/silksong/categories/any-bells.json";
import type { ModalAPI } from "../../hooks/useModal";
import type {
  CategoryDefinition,
  CategoryDirectory,
} from "../../lib/categories";
import { getCategoryConfigJSON } from "../../lib/categories";
import type { Game } from "../../lib/game-param";
import type { Config } from "../../lib/lss";
import {
  createILPack,
  createSplitsXml,
  importSplitsXml,
  isAutosplitIdSubsplit,
} from "../../lib/lss";
import { splitsFunctions } from "../../lib/splits";
import zipAsync from "../../lib/zip-async";

export function tryParseConfig(configInput: string): Config | null {
  try {
    return JSON5.parse<Config>(configInput);
  } catch (e) {
    console.error("tryParseConfig error:", e);
    return null;
  }
}

export function getInitialConfig(
  game: Game,
  searchParams: URLSearchParams,
): Config {
  const config = searchParams.get("config") ?? undefined;
  const parsedConfig = config ? tryParseConfig(atob(config)) : null;
  if (parsedConfig) {
    return parsedConfig;
  }

  return game === "hollowknight" ? HKCategoryAnyPercent : SSCategoryAnyPercent;
}

interface GenerateShareUrlOptions {
  configInput: string;
  game: Game;
  modalAPI: ModalAPI;
  setSearchParams: SetURLSearchParams;
}

export function generateShareUrl({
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
      setSearchParams({
        config: btoa(condensed),
        game,
      });
      modalAPI.showInfo({
        message: "Copy the URL from your browser's URL bar!",
        title: "Share URL Ready",
      });
    },
    title: "Share Custom Configuration",
  });
}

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

export function onImportGenerator({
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
                setConfigInput(JSON.stringify(jsonConfig, null, 4));
                modalAPI.closeModal();
              },
              onConfirm: () => {
                if (game === "hollowknight") {
                  jsonConfig.pauseOnMainMenu = true;
                } else {
                  jsonConfig.pauseOnFileSelect = true;
                }
                setConfigInput(JSON.stringify(jsonConfig, null, 4));
                modalAPI.closeModal();
              },
              title: "Pause on Main Menu Missing",
            });
          } else {
            setConfigInput(JSON.stringify(jsonConfig, null, 4));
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

type ValidateAutosplitsResults =
  | {
      message: string;
      success: false;
    }
  | {
      warning?: string;
      success: true;
    };

export function validateAutosplits(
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

export async function generateLss({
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

export function getCategoryDefinition(
  categories: CategoryDirectory,
  targetCategoryName: string,
): CategoryDefinition | undefined {
  return Object.values(categories)
    .flat()
    .find((category) => category.fileName === targetCategoryName);
}

interface LoadBuiltinOptions {
  builtin: string | undefined;
  categories: CategoryDirectory;
  game: Game;
  setConfigInput: Dispatch<SetStateAction<string>>;
  setConfigInputIsLoading: Dispatch<SetStateAction<boolean>>;
  setShareButtonDisabled: Dispatch<SetStateAction<boolean>>;
}

export function loadBuiltin({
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

interface DownloadSplitsArgs {
  fileName: string;
  splits: string;
}

export function downloadSplits({ splits, fileName }: DownloadSplitsArgs): void {
  const outBlob = new Blob([splits]);
  saveAs(outBlob, `${fileName}.lss`);
}

interface DownloadILsArgs {
  config: Config;
  game: Game;
  includeIcons: boolean;
}

export async function downloadILs({
  config,
  game,
  includeIcons,
}: DownloadILsArgs): Promise<boolean> {
  try {
    const { output, outputNames, zipName } = await createILPack(
      config,
      game,
      includeIcons,
    );

    const zipContents: Record<string, Uint8Array> = {};
    for (let i = 0; i < output.length; i++) {
      zipContents[outputNames[i]] = strToU8(output[i]);
    }

    const zippedData = await zipAsync(zipContents);

    saveAs(new Blob([zippedData]), zipName);

    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

interface ToggleAct1StartOptions {
  configInput: string;
}

type ToggleAct1StartResult =
  | {
      success: true;
      newConfig: string;
    }
  | {
      success: false;
      error: string;
    };

export function toggleAct1Start({
  configInput,
}: ToggleAct1StartOptions): ToggleAct1StartResult {
  const configObject = tryParseConfig(configInput);
  if (!configObject) {
    return {
      error:
        "Failed to parse config as JSON. If you manually edited the JSON configuration, check for editor errors.",
      success: false,
    };
  }

  let newConfig = structuredClone(configObject);

  if (newConfig.splitIds?.[0] === "StartNewGame") {
    newConfig.splitIds[0] = "Act1Start";
    // so offset appears at the top of the serialized config
    newConfig = {
      offset: "00:00:21.7600000",
      ...newConfig,
    };
  } else if (newConfig.splitIds?.[0] === "Act1Start") {
    newConfig.splitIds[0] = "StartNewGame";
    delete newConfig.offset;
  } else {
    return {
      error:
        "Cannot toggle autosave start unless the first split is either StartNewGame or Act1Start",
      success: false,
    };
  }
  return {
    newConfig: JSON.stringify(newConfig, null, 4),
    success: true,
  };
}

interface OnUserEditOptions {
  game: Game;
  setConfigInput: Dispatch<SetStateAction<string>>;
  setSearchParams: SetURLSearchParams;
  setShareButtonDisabled: Dispatch<SetStateAction<boolean>>;
}
export function onUserEditGenerator({
  game,
  setConfigInput,
  setSearchParams,
  setShareButtonDisabled,
}: OnUserEditOptions) {
  return (value: string | undefined): void => {
    setConfigInput(value ?? "");
    setShareButtonDisabled(false);
    setSearchParams({ game });
  };
}
