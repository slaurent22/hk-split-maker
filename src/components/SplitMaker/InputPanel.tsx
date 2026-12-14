import type { Dispatch, ReactNode, SetStateAction } from "react";
import { lazy, Suspense } from "react";
import { IoMdInformationCircleOutline } from "react-icons/io";
import type { ModalAPI } from "../../hooks/useModal";
import type { Game } from "../../lib/game-param";
import ArrowButton from "../Buttons/ArrowButton";
import EditorLoading from "../EditorLoading";
import { LABELS } from "../labels";
import { onToggleAct1StartGenerator } from "./split-maker-utils";

const SplitConfigEditor = lazy(
  () => import("../SplitConfigEditor/SplitConfigEditor"),
);

interface Props {
  configInput: string;
  configInputIsLoading: boolean;
  game: Game;
  modalAPI: ModalAPI;
  onSubmit: () => Promise<void>;
  onUserEdit: (value: string | undefined) => void;
  setConfigInput: Dispatch<SetStateAction<string>>;
  splitOutputIsLoading: boolean;
}

export default function InputPanel({
  configInput,
  game,
  modalAPI,
  onSubmit,
  setConfigInput,
  splitOutputIsLoading,
  configInputIsLoading,
  onUserEdit,
}: Props): ReactNode {
  const onToggleAct1Start = onToggleAct1StartGenerator({
    configInput,
    modalAPI,
    setConfigInput,
  });

  return (
    <div className="side" id="editor-section">
      <h2>Input Configuration</h2>
      <div className="output-container">
        <div className="row">
          <ArrowButton
            disabled={splitOutputIsLoading}
            id="submit-button"
            // needs to be a promise for Generate to work
            onClick={onSubmit}
            text="Generate"
          />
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
