import type { Dispatch, ReactNode, SetStateAction } from "react";
import { lazy, Suspense } from "react";
import { LuInfo } from "react-icons/lu";
import type { ModalAPI } from "../../hooks/useModal";
import type { Game } from "../../lib/game-param";
import ArrowButton from "../Buttons/ArrowButton";
import EditorLoading from "../EditorLoading";
import { LABELS } from "../labels";
import toggleAct1Start from "./utils/toggleAct1Start";

const SplitConfigEditor = lazy(
  () => import("../SplitConfigEditor/SplitConfigEditor"),
);

interface Props {
  configInput: string;
  configInputIsLoading: boolean;
  game: Game;
  isGenerationLoading: boolean;
  modalAPI: ModalAPI;
  onUserEdit: (value: string | undefined) => void;
  setConfigInput: Dispatch<SetStateAction<string>>;
}

export default function InputPanel({
  configInput,
  game,
  modalAPI,
  setConfigInput,
  isGenerationLoading,
  configInputIsLoading,
  onUserEdit,
}: Props): ReactNode {
  const onToggleAct1Start = (): void => {
    const toggleResult = toggleAct1Start({ configInput });
    if (toggleResult.success) {
      setConfigInput(toggleResult.newConfig);
    } else {
      modalAPI.showError({
        message: toggleResult.error,
        title: "Toggle Autosave Start Error",
      });
    }
  };

  const onToggleAct1StartInfoClick = (): void => {
    modalAPI.showInfo({
      message: (
        <div className="text-start">
          <p>
            This button toggles the starting split value between these two
            options:
          </p>
          <ul className="list-inside list-disc">
            <li>
              <span className="font-semibold">Start New Game (Start)</span> with{" "}
              <span className="font-semibold">0.000</span> timer start
            </li>
            <li>
              <span className="font-semibold">Act 1 Start (Start)</span> with{" "}
              <span className="font-semibold">21.760</span> timer start
            </li>
          </ul>

          <a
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
    <Suspense
      fallback={
        <div className="relative h-100 min-w-full border border-white">
          <EditorLoading label={LABELS.LOADING_SPLIT_CONFIG_EDITOR} />
        </div>
      }
    >
      <SplitConfigEditor
        isGeneratingSplits={isGenerationLoading}
        isLoading={configInputIsLoading}
        onChange={onUserEdit}
        value={configInput}
      >
        <div className="flex flex-wrap justify-between gap-4">
          {game === "silksong" && (
            <div className="flex items-center gap-1">
              <ArrowButton
                disabled={isGenerationLoading}
                id="toggle-act1-start"
                onClick={onToggleAct1Start}
                text="Toggle Autosave Start"
              />
              <button onClick={onToggleAct1StartInfoClick} type="button">
                <span className="sr-only">Learn more</span>
                <LuInfo size="1.5em" />
              </button>
            </div>
          )}
        </div>
      </SplitConfigEditor>
    </Suspense>
  );
}
