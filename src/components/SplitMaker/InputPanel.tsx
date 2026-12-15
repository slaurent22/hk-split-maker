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

  const onToggleAct1StartInfoClick = (): void => {
    modalAPI.showInfo({
      message: (
        <div className="text-start">
          <p>
            This button toggles the starting split value between these two
            options:
            <ul className="list-inside list-disc">
              <li>
                <span className="font-semibold">Start New Game (Start)</span>{" "}
                with <span className="font-semibold">0.000</span> timer start
              </li>
              <li>
                <span className="font-semibold">Act 1 Start (Start)</span> with{" "}
                <span className="font-semibold">21.760</span> timer start
              </li>
            </ul>
          </p>

          <a
            className="underline"
            href="https://www.speedrun.com/silksong/guides/5a1lq"
            rel="noreferrer"
            target="_blank"
          >
            Learn more about Autosave Start
          </a>
        </div>
      ),
      title: "Silksong Autosave Start",
    });
  };

  return (
    <div className="side" id="editor-section">
      <h2>Input Configuration</h2>
      <div className="output-container">
        <div className="flex flex-wrap justify-between gap-4">
          {game === "silksong" && (
            <div className="flex items-center gap-1">
              <ArrowButton
                disabled={splitOutputIsLoading}
                id="toggle-act1-start"
                onClick={onToggleAct1Start}
                text="Toggle Autosave Start"
              />
              <button onClick={onToggleAct1StartInfoClick} type="button">
                <span className="sr-only">Learn more</span>
                <IoMdInformationCircleOutline size="1.5em" />
              </button>
            </div>
          )}
          <ArrowButton
            disabled={splitOutputIsLoading}
            id="submit-button"
            // needs to be a promise for Generate to work
            onClick={onSubmit}
            text="Generate"
          />
        </div>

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
