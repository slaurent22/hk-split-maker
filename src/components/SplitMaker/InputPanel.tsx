import type { ReactNode } from "react";
import { lazy, Suspense } from "react";
import { LuInfo, LuListStart } from "react-icons/lu";
import type { ModalAPI } from "../../hooks/useModal.tsx";
import type { Game } from "../../lib/game-param.ts";
import Button from "../Buttons/Button.tsx";
import EditorLoading from "../EditorLoading.tsx";
import ExternalLink from "../ExternalLink.tsx";
import { LABELS } from "../labels.ts";
import toggleAct1Start from "./utils/toggleAct1Start.ts";

const SplitConfigEditor = lazy(
  () => import("../SplitConfigEditor/SplitConfigEditor.tsx"),
);

interface Props {
  configInput: string;
  configInputIsLoading: boolean;
  game: Game;
  isDownloadLoading: boolean;
  modalAPI: ModalAPI;
  onUserEdit: (value: string | undefined) => void;
}

export default function InputPanel({
  configInput,
  game,
  modalAPI,
  isDownloadLoading,
  configInputIsLoading,
  onUserEdit,
}: Props): ReactNode {
  const onToggleAct1Start = (): void => {
    const toggleResult = toggleAct1Start({ configInput });
    if (toggleResult.success) {
      onUserEdit(toggleResult.newConfig);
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

          <ExternalLink href="https://www.speedrun.com/silksong/guides/5a1lq">
            Learn more about Autosave Start
          </ExternalLink>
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
        isGeneratingSplits={isDownloadLoading}
        isLoading={configInputIsLoading}
        onChange={onUserEdit}
        toolbar={
          game === "silksong" && (
            <div className="flex items-center gap-2">
              <Button
                className="mr-1"
                disabled={isDownloadLoading}
                id="toggle-act1-start"
                onClick={onToggleAct1Start}
                size="small"
                type="secondary"
              >
                <LuListStart aria-hidden="true" />
                Toggle Autosave Start
              </Button>
              <button onClick={onToggleAct1StartInfoClick} type="button">
                <span className="sr-only">Learn more</span>
                <LuInfo size="1.5em" />
              </button>
            </div>
          )
        }
        value={configInput}
      />
    </Suspense>
  );
}
