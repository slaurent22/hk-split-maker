import type { ChangeEvent, ReactNode } from "react";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { IoMdInformationCircleOutline } from "react-icons/io";
import { useSearchParams } from "react-router-dom";
import type { CategoryDefinition } from "../asset/hollowknight/categories/category-directory.json.d";
import { useCurrentGame } from "../hooks";
import { getCategoryDirectory } from "../lib/categories";
import type { Config } from "../lib/lss";
import ArrowButton from "./ArrowButton";
import EditorLoading from "./EditorLoading";
import { LABELS } from "./labels";
import type { ModalState } from "./Modal";
import Modal from "./Modal";
import ShareButton from "./ShareButton";
import {
  getCategoryDefinition,
  getInitialConfig,
  loadBuiltin,
  onDownloadGenerator,
  onDownloadILsGenerator,
  onImportGenerator,
  onShareGenerator,
  onSubmitGenerator,
  onToggleAct1StartGenerator,
  onUserEditGenerator,
} from "./split-maker-utils";

const CategorySelect = lazy(() => import("./CategorySelect"));
const SplitConfigEditor = lazy(
  () => import("./SplitConfigEditor/SplitConfigEditor"),
);
const SplitOutputEditor = lazy(() => import("./SplitOutputEditor"));

export default function SplitMaker(): ReactNode {
  const game = useCurrentGame();
  const [searchParams, setSearchParams] = useSearchParams();
  const builtin = searchParams.get("builtin") ?? undefined;
  const initialConfig = getInitialConfig(game, searchParams);
  const [configInput, setConfigInput] = useState(
    JSON.stringify(initialConfig, null, 4),
  );
  const categories = getCategoryDirectory(game);
  const [shareButtonDisabled, setShareButtonDisabled] = useState(true);

  const [splitOutput, setSplitOutput] = useState("");
  const [configInputIsLoading, setConfigInputIsLoading] = useState(false);
  const [splitOutputIsLoading, setSplitOutputIsLoading] = useState(false);
  const [splitConfig, setSplitConfig] = useState<Config | null>(null);
  const [downloadButtonsDisabled, setDownloadButtonsDisabled] = useState(false);
  const [includeIcons, setIncludeIcons] = useState(true);
  const [modal, setModal] = useState<ModalState | null>(null);

  const closeModal = useCallback((): void => {
    setModal(null);
  }, []);

  const showError = useCallback((title: string, message: string): void => {
    setModal({ kind: "alert", message, title, variant: "error" });
  }, []);

  const showInfo = useCallback((title: string, message: string): void => {
    setModal({ kind: "alert", message, title, variant: "info" });
  }, []);

  const onSplitOutputChange = (value: string | undefined): void => {
    setSplitOutput(value ?? "");
  };

  const onShare = onShareGenerator({
    configInput,
    game,
    setModal,
    setSearchParams,
    showError,
    showInfo,
  });

  // Called only by the editor
  const onUserEdit = onUserEditGenerator({
    game,
    setConfigInput,
    setSearchParams,
    setShareButtonDisabled,
  });

  useEffect(() => {
    // biome-ignore lint/nursery/noFloatingPromises: valid inside useEffect
    loadBuiltin({
      builtin,
      game,
      setConfigInput,
      setConfigInputIsLoading,
      setShareButtonDisabled,
    });
  }, [builtin, game]);

  const onCategorySelect = (newValue: CategoryDefinition | null): void => {
    if (newValue) {
      setSearchParams({ builtin: newValue.fileName, game });
    }
  };

  const onImportButton = (): void => {
    document.getElementById("import-input")?.click();
  };

  const onImport = onImportGenerator({ game, setConfigInput, showError });

  const onSubmit = onSubmitGenerator({
    configInput,
    game,
    includeIcons,
    setSplitConfig,
    setSplitOutput,
    setSplitOutputIsLoading,
    showError,
  });

  const onDownload = onDownloadGenerator(splitOutput, configInput);

  const onDownloadILs = onDownloadILsGenerator({
    game,
    includeIcons,
    setDownloadButtonsDisabled,
    showError,
    splitConfig,
  });

  const onToggleAct1Start = onToggleAct1StartGenerator({
    configInput,
    setConfigInput,
    showError,
  });

  const toggleIconsOnChange = (e: ChangeEvent<HTMLInputElement>): void =>
    setIncludeIcons(e.target.checked);

  return (
    <div id="input-output">
      <Modal modal={modal} onClose={closeModal} />
      <div className="side" id="editor-section">
        <h2>Input Configuration</h2>
        <div className="output-container">
          <div className="row">
            <input id="import-input" onChange={onImport} type="file" />
            <ArrowButton
              id="import-button"
              onClick={onImportButton}
              text="Import Splits"
            />
            <ArrowButton
              id="submit-button"
              // needs to be a promise for Generate to work
              onClick={onSubmit}
              text="Generate"
            />
            <ShareButton
              disabled={shareButtonDisabled}
              id="share-button"
              onClick={onShare}
            />
          </div>
          <Suspense fallback={<div>Loading category select...</div>}>
            <CategorySelect
              data={categories}
              defaultValue={
                getCategoryDefinition(categories, builtin ?? "") ?? null
              }
              id="categories"
              onChange={onCategorySelect}
            />
          </Suspense>
          <div>
            <input
              checked={includeIcons}
              id="generate-icons-toggle"
              onChange={toggleIconsOnChange}
              type="checkbox"
            />
            <label htmlFor="generate-icons-toggle">Include icons</label>
          </div>
          {game === "silksong" && (
            <div className="row" style={{ alignItems: "center" }}>
              <ArrowButton
                id="toggle-act1-start"
                onClick={onToggleAct1Start}
                text="Toggle Autosave Start"
              />
              <a
                href="https://www.speedrun.com/silksong/guides/5a1lq"
                rel="noreferrer"
                target="_blank"
              >
                <IoMdInformationCircleOutline size="1.5em" />
              </a>
            </div>
          )}
          <Suspense
            fallback={
              <div className="hk-split-maker-monaco-editor">
                <EditorLoading label={LABELS.LOADING_SPLIT_CONFIG_EDITOR} />
              </div>
            }
          >
            <SplitConfigEditor
              isLoading={configInputIsLoading}
              onChange={onUserEdit}
              value={configInput}
            />
          </Suspense>
        </div>
      </div>
      <div className="side" id="output-section">
        <h2>Output Splits File</h2>
        <div className="output-container">
          <div className="row">
            <ArrowButton
              disabled={
                splitOutput.length === 0 ||
                splitOutputIsLoading ||
                downloadButtonsDisabled
              }
              id="download-button"
              onClick={onDownload}
              text="Download"
            />
            <ArrowButton
              disabled={
                splitOutput.length === 0 ||
                splitOutputIsLoading ||
                downloadButtonsDisabled
              }
              id="download-button"
              onClick={onDownloadILs}
              text="Download ILs"
            />
          </div>
          <Suspense
            fallback={
              <div className="hk-split-maker-monaco-editor">
                <EditorLoading label={LABELS.LOADING_SPLIT_OUTPUT_EDITOR} />
              </div>
            }
          >
            <SplitOutputEditor
              defaultValue={splitOutput}
              isLoading={splitOutputIsLoading}
              onChange={onSplitOutputChange}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
