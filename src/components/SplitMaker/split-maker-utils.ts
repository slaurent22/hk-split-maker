import { strToU8, zip } from "fflate";
import { saveAs } from "file-saver";
import JSON5 from "json5";
import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import { useState } from "react";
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
  buildSplitsFileName,
  createILPack,
  createSplitsXml,
  importSplitsXml,
  isAutosplitIdSubsplit,
} from "../../lib/lss";
import { splitsFunctions } from "../../lib/splits";

function tryParseConfig(configInput: string): Config | null {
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

interface OnShareOptions {
  configInput: string;
  game: Game;
  modalAPI: ModalAPI;
  setSearchParams: SetURLSearchParams;
}

export function onShareGenerator({
  configInput,
  modalAPI,
  setSearchParams,
  game,
}: OnShareOptions): () => void {
  return (): void => {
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
  };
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
      warning: false;
      ok: false;
    }
  | {
      message: null;
      warning: false;
      ok: true;
    }
  | {
      message: string;
      warning: true;
      ok: true;
    };
function validateAutosplits(
  game: Game,
  configObject: Config,
): ValidateAutosplitsResults {
  if (game === "hollowknight") {
    if (!configObject.splitIds?.length) {
      return {
        message: "For Hollow Knight, you need at least one autosplit.",
        ok: false,
        warning: false,
      };
    }
  } else if (
    game === "silksong" &&
    (!configObject.splitIds || configObject.splitIds.length < 2)
  ) {
    return {
      message:
        "For Silksong, you need at least two autosplits. The first one is the start trigger, and subsequent ones are the segments.",
      ok: false,
      warning: false,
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
      message: `One or more split ids are unknown. Your .lss file is still downloaded but these autosplits might not work: ${undefinedSplitIds.join(", ")}`,
      ok: true,
      warning: true,
    };
  }

  return {
    message: null,
    ok: true,
    warning: false,
  };
}

interface OnSubmitOptions {
  configInput: string;
  game: Game;
  includeIcons: boolean;
  modalAPI: ModalAPI;
  setSplitConfig: Dispatch<SetStateAction<Config | null>>;
  setSplitOutput: Dispatch<SetStateAction<string>>;
  setSplitOutputIsLoading: Dispatch<SetStateAction<boolean>>;
}

function onSubmitGenerator({
  configInput,
  game,
  includeIcons,
  modalAPI,
  setSplitConfig,
  setSplitOutput,
  setSplitOutputIsLoading,
}: OnSubmitOptions) {
  return async (): Promise<boolean> => {
    const configObject = tryParseConfig(configInput);
    if (!configObject) {
      modalAPI.showError({
        message: "Failed to parse config as JSON",
        title: "Invalid JSON",
      });
      return false;
    }

    const { ok, warning, message } = validateAutosplits(game, configObject);
    if (!ok) {
      modalAPI.showError({ message, title: "Invalid Configuration" });
      return false;
    }
    if (warning) {
      modalAPI.showInfo({
        message,
        title: "Possible problems with your config",
      });
    }

    setSplitConfig(configObject);

    let output = "";

    setSplitOutputIsLoading(true);

    try {
      // todo: runtime schema validation
      output = await createSplitsXml(configObject, game, includeIcons);
    } catch (e) {
      console.error(e);
      modalAPI.showError({
        message:
          "Failed to create splits. The error has been logged to console.error",
        title: "Generation Failed",
      });
      return false;
    } finally {
      setSplitOutputIsLoading(false);
    }

    setSplitOutput(output);
    return true;
  };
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
        setShareButtonDisabled(false);
      }
    })
    .finally(() => {
      if (!cancelled) {
        setConfigInputIsLoading(false);
        setShareButtonDisabled(false);
      }
    });

  return () => {
    cancelled = true;
    setConfigInputIsLoading(false);
    setShareButtonDisabled(false);
  };
}

function onDownloadGenerator(
  splitOutput: string,
  configInput: string,
): () => void {
  return (): void => {
    const outBlob = new Blob([splitOutput]);
    const splitName = buildSplitsFileName(tryParseConfig(configInput));
    saveAs(outBlob, `${splitName}.lss`);
  };
}

interface OnDownloadILsOptions {
  game: Game;
  includeIcons: boolean;
  modalAPI: ModalAPI;
  setDownloadButtonsDisabled: Dispatch<SetStateAction<boolean>>;
  splitConfig: Config | null;
}

function onDownloadILsGenerator({
  game,
  includeIcons,
  modalAPI,
  setDownloadButtonsDisabled,
  splitConfig,
}: OnDownloadILsOptions): () => Promise<void> {
  return async (): Promise<void> => {
    let output: Array<string> = [];
    let outputNames: Array<string> = [];
    let zipName = "";

    setDownloadButtonsDisabled(true);

    try {
      ({ output, outputNames, zipName } = await createILPack(
        splitConfig,
        game,
        includeIcons,
      ));
    } catch (e) {
      console.error(e);
      modalAPI.showError({
        message:
          "Failed to create ILs pack. The error has been logged to console.error",
        title: "Export Failed",
      });
      setDownloadButtonsDisabled(false);
      return;
    }

    const zipContents: Record<string, Uint8Array> = {};
    for (let i = 0; i < output.length; i++) {
      zipContents[outputNames[i]] = strToU8(output[i]);
    }

    zip(zipContents, (err, data) => {
      if (err) {
        console.error(err);
        modalAPI.showError({
          message:
            "Failed to create ILs pack. The error has been logged to console.error",
          title: "Export Failed",
        });
      } else {
        saveAs(new Blob([data]), zipName);
      }
      setDownloadButtonsDisabled(false);
    });
  };
}

interface OnToggleAct1StartOptions {
  configInput: string;
  modalAPI: ModalAPI;
  setConfigInput: Dispatch<SetStateAction<string>>;
}

export function onToggleAct1StartGenerator({
  configInput,
  modalAPI,
  setConfigInput,
}: OnToggleAct1StartOptions): () => void {
  return (): void => {
    const configObject = tryParseConfig(configInput);
    if (!configObject) {
      modalAPI.showError({
        message: "Failed to parse config as JSON",
        title: "Invalid JSON",
      });
      return;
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
      modalAPI.showError({
        message:
          "Cannot toggle autosave start unless the first split is either StartNewGame or Act1Start",
        title: "Cannot Toggle Autosave Start",
      });
      return;
    }

    setConfigInput(JSON.stringify(newConfig, null, 4));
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

interface UseSplitGenerationOptions {
  configInput: string;
  game: Game;
  includeIcons: boolean;
  modalAPI: ModalAPI;
}

interface Generation {
  downloadButtonsDisabled: boolean;
  onDownload: () => void;
  onDownloadILs: () => Promise<void>;
  onSplitOutputChange: (value: string | undefined) => void;
  onSubmit: () => Promise<boolean>;
  splitOutput: string;
  splitOutputIsLoading: boolean;
}

export function useSplitGeneration({
  configInput,
  game,
  includeIcons,
  modalAPI,
}: UseSplitGenerationOptions): Generation {
  const [splitOutput, setSplitOutput] = useState("");
  const [splitOutputIsLoading, setSplitOutputIsLoading] = useState(false);
  const [splitConfig, setSplitConfig] = useState<Config | null>(null);
  const [downloadButtonsDisabled, setDownloadButtonsDisabled] = useState(false);

  const onSplitOutputChange = (value: string | undefined): void => {
    setSplitOutput(value ?? "");
  };

  const onSubmit = onSubmitGenerator({
    configInput,
    game,
    includeIcons,
    modalAPI,
    setSplitConfig,
    setSplitOutput,
    setSplitOutputIsLoading,
  });

  const onDownload = onDownloadGenerator(splitOutput, configInput);

  const onDownloadILs = onDownloadILsGenerator({
    game,
    includeIcons,
    modalAPI,
    setDownloadButtonsDisabled,
    splitConfig,
  });

  return {
    downloadButtonsDisabled,
    onDownload,
    onDownloadILs,
    onSplitOutputChange,
    onSubmit,
    splitOutput,
    splitOutputIsLoading,
  };
}
