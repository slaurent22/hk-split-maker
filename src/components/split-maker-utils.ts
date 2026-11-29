import { saveAs } from "file-saver";
import JSON5 from "json5";
import JSZip from "jszip";
import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import type { SetURLSearchParams } from "react-router-dom";
import HKCategoryAnyPercent from "../asset/hollowknight/categories/any.json";
import type { CategoryDefinition } from "../asset/hollowknight/categories/category-directory.json.d";
import SSCategoryAnyPercent from "../asset/silksong/categories/any-bells.json";
import { getCategoryConfigJSON, getCategoryDirectory } from "../lib/categories";
import type { Game } from "../lib/game-param";
import type { Config } from "../lib/lss";
import {
  buildSplitsFileName,
  createILPack,
  createSplitsXml,
  importSplitsXml,
} from "../lib/lss";
import type { ModalState } from "./Modal";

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
  const parsedConfig = config ? tryParseConfig(config) : null;
  if (parsedConfig) {
    return parsedConfig;
  }

  return game === "hollowknight" ? HKCategoryAnyPercent : SSCategoryAnyPercent;
}

interface OnShareOptions {
  configInput: string;
  game: Game;
  setModal: Dispatch<SetStateAction<ModalState | null>>;
  setSearchParams: SetURLSearchParams;
  showError: (title: string, message: string) => void;
  showInfo: (title: string, message: string) => void;
}

export function onShareGenerator({
  configInput,
  setModal,
  showError,
  setSearchParams,
  showInfo,
  game,
}: OnShareOptions): () => void {
  return (): void => {
    setModal({
      confirmLabel: "Proceed",
      kind: "confirm",
      message:
        "This will create a disgusting URL. Only use for custom configurations. Proceed?",
      onConfirm: (): void => {
        const parsedConfig = tryParseConfig(configInput);
        if (!parsedConfig) {
          showError("Invalid JSON", "Failed to parse config as JSON");
          return;
        }
        const condensed = JSON.stringify(parsedConfig);
        setSearchParams({
          config: btoa(condensed),
          game,
        });
        showInfo(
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
  setConfigInput: Dispatch<SetStateAction<string>>;
  showError: (title: string, message: string) => void;
}

export function onImportGenerator({
  game,
  setConfigInput,
  showError,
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
          setConfigInput(JSON.stringify(jsonConfig, null, 4));
        } catch (e) {
          console.error(e);
          showError(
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
      ok: false;
    }
  | {
      message: null;
      ok: true;
    };

export function validateAutosplits(
  game: Game,
  configObject: Config,
): ValidateAutosplitsResults {
  if (game === "hollowknight") {
    if (!configObject.splitIds?.length) {
      return {
        message: "For Hollow Knight, you need at least one autosplit.",
        ok: false,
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
    };
  }

  return {
    message: null,
    ok: true,
  };
}

interface OnSubmitOptions {
  configInput: string;
  game: Game;
  includeIcons: boolean;
  setSplitConfig: Dispatch<SetStateAction<Config | null>>;
  setSplitOutput: Dispatch<SetStateAction<string>>;
  setSplitOutputIsLoading: Dispatch<SetStateAction<boolean>>;
  showError: (title: string, message: string) => void;
}

export function onSubmitGenerator({
  configInput,
  game,
  showError,
  setSplitConfig,
  setSplitOutputIsLoading,
  includeIcons,
  setSplitOutput,
}: OnSubmitOptions) {
  return async (): Promise<void> => {
    const configObject = tryParseConfig(configInput);
    if (!configObject) {
      showError("Invalid JSON", "Failed to parse config as JSON");
      return;
    }

    const { ok, message } = validateAutosplits(game, configObject);
    if (!ok) {
      showError("Invalid Configuration", message);
      return;
    }

    setSplitConfig(configObject);

    let output = "";

    const submitButton = document.getElementById(
      "submit-button",
    ) as HTMLInputElement;
    submitButton.disabled = true;
    setSplitOutputIsLoading(true);

    try {
      // todo: runtime schema validation
      output = await createSplitsXml(configObject, game, includeIcons);
    } catch (e) {
      console.error(e);
      showError(
        "Generation Failed",
        "Failed to create splits. The error has been logged to console.error",
      );
      return;
    } finally {
      submitButton.disabled = false;
      setSplitOutputIsLoading(false);
    }

    setSplitOutput(output);
  };
}

export function getCategoryDefinition(
  categories: Record<string, Array<CategoryDefinition>>,
  targetCategoryName: string,
): CategoryDefinition | undefined {
  return Object.values(categories)
    .flat()
    .find((category) => category.fileName === targetCategoryName);
}

interface LoadBuiltinOptions {
  builtin: string | undefined;
  game: Game;
  setConfigInput: Dispatch<SetStateAction<string>>;
  setConfigInputIsLoading: Dispatch<SetStateAction<boolean>>;
  setShareButtonDisabled: Dispatch<SetStateAction<boolean>>;
}

export async function loadBuiltin({
  builtin,
  game,
  setConfigInputIsLoading,
  setShareButtonDisabled,
  setConfigInput,
}: LoadBuiltinOptions): Promise<(() => void) | undefined> {
  const categories = getCategoryDirectory(game);
  if (!(builtin && getCategoryDefinition(categories, builtin))) {
    return;
  }

  let cancelled = false;
  setConfigInputIsLoading(true);
  setShareButtonDisabled(true);

  await getCategoryConfigJSON(builtin, game)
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

export function onDownloadGenerator(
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
  setDownloadButtonsDisabled: Dispatch<SetStateAction<boolean>>;
  showError: (title: string, message: string) => void;
  splitConfig: Config | null;
}

export function onDownloadILsGenerator({
  setDownloadButtonsDisabled,
  splitConfig,
  game,
  includeIcons,
  showError,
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
      showError(
        "Export Failed",
        "Failed to create ILs pack. The error has been logged to console.error",
      );
      setDownloadButtonsDisabled(false);
      return;
    }

    const zip = new JSZip();
    for (let i = 0; i < output.length; i++) {
      zip.file(outputNames[i], output[i]);
    }

    // do not try to await zip.generateAsync, because React needs to re-render
    // to use the effect of the above setDownloadILsDisabled
    zip
      .generateAsync({ type: "blob" })
      .then((content) => {
        saveAs(content, zipName);
      })
      .catch((e) => {
        console.error(e);
        showError(
          "Export Failed",
          "Failed to create ILs pack. The error has been logged to console.error",
        );
      })
      .finally(() => {
        setDownloadButtonsDisabled(false);
      });
  };
}

interface OnToggleAct1StartOptions {
  configInput: string;
  setConfigInput: Dispatch<SetStateAction<string>>;
  showError: (title: string, message: string) => void;
}

export function onToggleAct1StartGenerator({
  configInput,
  showError,
  setConfigInput,
}: OnToggleAct1StartOptions): () => void {
  return (): void => {
    const configObject = tryParseConfig(configInput);
    if (!configObject) {
      showError("Invalid JSON", "Failed to parse config as JSON");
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
      showError(
        "Cannot Toggle Autosave Start",
        "Cannot toggle autosave start unless the first split is either StartNewGame or Act1Start",
      );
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
  setShareButtonDisabled,
  setSearchParams,
}: OnUserEditOptions) {
  return (value: string | undefined): void => {
    setConfigInput(value ?? "");
    setShareButtonDisabled(false);
    setSearchParams({ game });
  };
}
