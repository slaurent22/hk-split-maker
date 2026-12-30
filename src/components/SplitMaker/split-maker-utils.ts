import { strToU8, zip } from "fflate";
import { saveAs } from "file-saver";
import JSON5 from "json5";
import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import { useState } from "react";
import type { SetURLSearchParams } from "react-router-dom";
import type { ModalAPI } from "../../hooks";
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
import { stringifyConfig } from "./utils/stringifyConfig";

const OUTDATED_HOLLOWKNIGHT_BUILTINS: Set<string> = new Set([]);
const OUTDATED_SILKSONG_BUILTINS: Set<string> = new Set([]);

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

function tryParseConfig(configInput: string): Config | null {
  try {
    return JSON5.parse<Config>(configInput);
  } catch (e) {
    console.error("tryParseConfig error:", e);
    return null;
  }
}

export function getInitialConfigJSON(
  game: Game,
  searchParams: URLSearchParams,
): Promise<string> {
  const config = searchParams.get("config") ?? undefined;
  const parsedConfig = config ? tryParseConfig(atob(config)) : null;
  if (parsedConfig) {
    return Promise.resolve(stringifyConfig(parsedConfig));
  }

  return getCategoryConfigJSON(
    game === "hollowknight" ? "any" : "any-bells",
    game,
  );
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
          modalAPI.showError("Invalid JSON", "Failed to parse config as JSON");
          return;
        }
        const condensed = JSON.stringify(parsedConfig);
        // biome-ignore assist/source/useSortedKeys: search params order
        setSearchParams({
          game,
          config: btoa(condensed),
        });
        modalAPI.showInfo(
          "Share URL Ready",
          "Copy the URL from your browser's URL bar!",
        );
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
          modalAPI.showError(
            "Import Failed",
            "Failed to import splits. The error has been logged to console.error",
          );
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
    if (!configObject.splits?.length) {
      return {
        message: "For Hollow Knight, you need at least one autosplit.",
        ok: false,
        warning: false,
      };
    }
  } else if (
    game === "silksong" &&
    (!configObject.splits || configObject.splits.length < 2)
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

  const undefinedSplitIds = configObject.splits.filter((split) => {
    const { autosplitId } = isAutosplitIdSubsplit(split);
    return !splitDefinitions.has(autosplitId);
  });
  if (undefinedSplitIds.length > 0) {
    const undefinedSplitsDisplay = undefinedSplitIds
      .map(({ id }) => {
        if (!id) {
          return "undefined";
        }
        return id;
      })
      .join(", ");
    return {
      message: `One or more split ids are unknown: ${undefinedSplitsDisplay}`,
      ok: true,
      warning: true,
    };
  }

  if (currentBuiltinIsOutdated()) {
    return {
      message:
        "This builtin may be outdated. There may be a newer route, or the linked notes might be inconsistent with the splits. Your splits have been generated regardless.",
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
  return async (): Promise<void> => {
    const configObject = tryParseConfig(configInput);
    if (!configObject) {
      modalAPI.showError("Invalid JSON", "Failed to parse config as JSON");
      return;
    }

    const { ok, warning, message } = validateAutosplits(game, configObject);
    if (!ok) {
      modalAPI.showError("Invalid Configuration", message);
      return;
    }
    if (warning) {
      modalAPI.showInfo("Possible problems with your config", message);
    }

    setSplitConfig(configObject);

    let output = "";

    setSplitOutputIsLoading(true);

    try {
      // todo: runtime schema validation
      output = await createSplitsXml(configObject, game, includeIcons);
    } catch (e) {
      console.error(e);
      modalAPI.showError(
        "Generation Failed",
        "Failed to create splits. The error has been logged to console.error",
      );
      return;
    } finally {
      setSplitOutputIsLoading(false);
    }

    setSplitOutput(output);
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
      }
    })
    .finally(() => {
      if (!cancelled) {
        setConfigInputIsLoading(false);
      }
    });

  return () => {
    cancelled = true;
    setConfigInputIsLoading(false);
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
      modalAPI.showError(
        "Export Failed",
        "Failed to create ILs pack. The error has been logged to console.error",
      );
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
        modalAPI.showError(
          "Export Failed",
          "Failed to create ILs pack. The error has been logged to console.error",
        );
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
      modalAPI.showError("Invalid JSON", "Failed to parse config as JSON");
      return;
    }

    let newConfig = structuredClone(configObject);

    if (newConfig.splits[0].id === "StartNewGame") {
      newConfig.splits[0].id = "Act1Start";
      // so offset appears at the top of the serialized config
      newConfig = {
        offset: "00:00:21.7600000",
        ...newConfig,
      };
    } else if (newConfig.splits[0].id === "Act1Start") {
      newConfig.splits[0].id = "StartNewGame";
      delete newConfig.offset;
    } else {
      modalAPI.showError(
        "Cannot Toggle Autosave Start",
        "Cannot toggle autosave start unless the first split is either StartNewGame or Act1Start",
      );
      return;
    }

    setConfigInput(stringifyConfig(newConfig));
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
  onSubmit: () => Promise<void>;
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
