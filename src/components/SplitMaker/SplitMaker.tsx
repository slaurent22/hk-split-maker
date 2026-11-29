import type { ChangeEvent, ReactNode } from "react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { IoMdInformationCircleOutline } from "react-icons/io";
import { useSearchParams } from "react-router-dom";
import type { CategoryDefinition } from "../../asset/hollowknight/categories/category-directory.json.d";
import { useCurrentGame, useModal } from "../../hooks";
import { getCategoryDirectory } from "../../lib/categories";
import type { Config } from "../../lib/lss";
import ArrowButton from "../ArrowButton";
import EditorLoading from "../EditorLoading";
import { CSS_CLASS as HKSM_BUTTON_CSS_CLASS } from "../HKSMButton";
import { LABELS } from "../labels";
import Modal from "../Modal";
import ShareButton from "../ShareButton";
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

const CategorySelect = lazy(() => import("../CategorySelect"));
const SplitConfigEditor = lazy(
  () => import("../SplitConfigEditor/SplitConfigEditor"),
);
const SplitOutputEditor = lazy(() => import("../SplitOutputEditor"));

export default function SplitMaker(): ReactNode {
  const game = useCurrentGame();
  const [searchParams, setSearchParams] = useSearchParams();
  const builtin = searchParams.get("builtin") ?? undefined;
  const [initialConfig] = useState(() => getInitialConfig(game, searchParams));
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
  const modalAPI = useModal();

  const onSplitOutputChange = (value: string | undefined): void => {
    setSplitOutput(value ?? "");
  };

  const onShare = onShareGenerator({
    configInput,
    game,
    modalAPI,
    setSearchParams,
  });

  // Called only by the editor
  const onUserEdit = onUserEditGenerator({
    game,
    setConfigInput,
    setSearchParams,
    setShareButtonDisabled,
  });

  useEffect(
    () =>
      loadBuiltin({
        builtin,
        categories,
        game,
        setConfigInput,
        setConfigInputIsLoading,
        setShareButtonDisabled,
      }),
    [builtin, categories, game],
  );

  const onCategorySelect = (newValue: CategoryDefinition | null): void => {
    if (newValue) {
      setSearchParams({ builtin: newValue.fileName, game });
    }
  };

  const importInputRef = useRef<HTMLInputElement>(null);

  const onImportButton = (): void => {
    importInputRef.current?.click();
  };

  const onImport = onImportGenerator({ game, modalAPI, setConfigInput });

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

  const onToggleAct1Start = onToggleAct1StartGenerator({
    configInput,
    modalAPI,
    setConfigInput,
  });

  const toggleIconsOnChange = (e: ChangeEvent<HTMLInputElement>): void =>
    setIncludeIcons(e.target.checked);

  return (
    <div id="input-output">
      <Modal modal={modalAPI.modal} onClose={modalAPI.closeModal} />
      <div className="side" id="editor-section">
        <h2>Input Configuration</h2>
        <div className="output-container">
          <div className="row">
            <input onChange={onImport} ref={importInputRef} type="file" />
            <ArrowButton
              disabled={splitOutputIsLoading}
              id="import-button"
              onClick={onImportButton}
              text="Import Splits"
            />
            <ArrowButton
              disabled={splitOutputIsLoading}
              id="submit-button"
              // needs to be a promise for Generate to work
              onClick={onSubmit}
              text="Generate"
            />
            <ShareButton
              disabled={shareButtonDisabled || splitOutputIsLoading}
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
              disabled={splitOutputIsLoading}
              id="categories"
              onChange={onCategorySelect}
            />
          </Suspense>
          <div>
            <input
              checked={includeIcons}
              disabled={splitOutputIsLoading}
              id="generate-icons-toggle"
              onChange={toggleIconsOnChange}
              type="checkbox"
            />
            <label htmlFor="generate-icons-toggle">Include icons</label>
          </div>
          {game === "silksong" && (
            <div className="row" style={{ alignItems: "center" }}>
              <ArrowButton
                disabled={splitOutputIsLoading}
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
              isGeneratingSplits={splitOutputIsLoading}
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
              className={HKSM_BUTTON_CSS_CLASS.DOWNLOAD_BUTTON}
              disabled={
                splitOutput.length === 0 ||
                splitOutputIsLoading ||
                downloadButtonsDisabled
              }
              id="download-splits-button"
              onClick={onDownload}
              text="Download"
            />
            <ArrowButton
              className={HKSM_BUTTON_CSS_CLASS.DOWNLOAD_BUTTON}
              disabled={
                splitOutput.length === 0 ||
                splitOutputIsLoading ||
                downloadButtonsDisabled
              }
              id="download-ils-button"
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
