import type { ChangeEvent, Dispatch, ReactNode, SetStateAction } from "react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { IoMdInformationCircleOutline } from "react-icons/io";
import { useSearchParams } from "react-router-dom";
import type { CategoryDefinition } from "../../asset/hollowknight/categories/category-directory.json.d";
import type { ModalAPI } from "../../hooks";
import { getCategoryDirectory } from "../../lib/categories";
import type { Game } from "../../lib/game-param";
import ArrowButton from "../ArrowButton";
import EditorLoading from "../EditorLoading";
import { LABELS } from "../labels";
import ShareButton from "../ShareButton";
import {
  getCategoryDefinition,
  loadBuiltin,
  onImportGenerator,
  onShareGenerator,
  onToggleAct1StartGenerator,
  onUserEditGenerator,
} from "./split-maker-utils";

const CategorySelect = lazy(() => import("../CategorySelect"));
const SplitConfigEditor = lazy(
  () => import("../SplitConfigEditor/SplitConfigEditor"),
);

interface Props {
  configInput: string;
  game: Game;
  includeIcons: boolean;
  modalAPI: ModalAPI;
  onSubmit: () => Promise<void>;
  setConfigInput: Dispatch<SetStateAction<string>>;
  setIncludeIcons: Dispatch<SetStateAction<boolean>>;
  splitOutputIsLoading: boolean;
}

export default function InputPanel({
  configInput,
  game,
  includeIcons,
  modalAPI,
  onSubmit,
  setConfigInput,
  setIncludeIcons,
  splitOutputIsLoading,
}: Props): ReactNode {
  const [searchParams, setSearchParams] = useSearchParams();
  const builtin = searchParams.get("builtin") ?? undefined;
  const categories = getCategoryDirectory(game);
  const [configInputIsLoading, setConfigInputIsLoading] = useState(false);
  const [shareButtonDisabled, setShareButtonDisabled] = useState(true);
  const importInputRef = useRef<HTMLInputElement>(null);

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
    [builtin, categories, game, setConfigInput],
  );

  const onCategorySelect = (newValue: CategoryDefinition | null): void => {
    if (newValue) {
      setSearchParams({ builtin: newValue.fileName, game });
    }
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

  const onImport = onImportGenerator({ game, modalAPI, setConfigInput });

  const onToggleAct1Start = onToggleAct1StartGenerator({
    configInput,
    modalAPI,
    setConfigInput,
  });

  const onImportButton = (): void => {
    importInputRef.current?.click();
  };

  const toggleIconsOnChange = (e: ChangeEvent<HTMLInputElement>): void =>
    setIncludeIcons(e.target.checked);

  return (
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
  );
}
