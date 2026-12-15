import type { ChangeEvent, Dispatch, ReactNode, SetStateAction } from "react";
import { lazy, Suspense, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import hollowKnight from "../../asset/image/hollowknight.png";
import logo from "../../asset/image/logo.png";
import silksong from "../../asset/image/silksong.png";
import type { ModalAPI } from "../../hooks/useModal";
import type { CategoryDefinition } from "../../lib/categories.ts";
import { getCategoryDirectory } from "../../lib/categories.ts";
import type { Game } from "../../lib/game-param.ts";
import Button from "../Buttons/Button.tsx";
import RadioCardGroup from "../RadioCardGroup.tsx";
import {
  getCategoryDefinition,
  onImportGenerator,
  onShareGenerator,
} from "./split-maker-utils.ts";
import "./Configuration.css";
import CommitMessage from "../CommitMessage.tsx";
import { HowToUse } from "../HowToUse";

const CategorySelect = lazy(() => import("../CategorySelect"));

const GAMES: Array<{ value: Game; label: string; imageSrc: string }> = [
  {
    imageSrc: hollowKnight,
    label: "Hollow Knight",
    value: "hollowknight",
  },
  {
    imageSrc: silksong,
    label: "Silksong",
    value: "silksong",
  },
];

interface Props {
  configInput: string;
  downloadDisabled: boolean;
  game: Game;
  includeIcons: boolean;
  modalAPI: ModalAPI;
  onDownload: () => void;
  onDownloadILs: () => Promise<void>;
  setConfigInput: Dispatch<SetStateAction<string>>;
  setIncludeIcons: Dispatch<SetStateAction<boolean>>;
  shareButtonDisabled: boolean;
  splitOutputIsLoading: boolean;
}

export default function Configuration({
  game,
  configInput,
  includeIcons,
  modalAPI,
  setConfigInput,
  setIncludeIcons,
  splitOutputIsLoading,
  shareButtonDisabled,
  onDownload,
  onDownloadILs,
  downloadDisabled,
}: Props): ReactNode {
  const [searchParams, setSearchParams] = useSearchParams();
  const builtin = searchParams.get("builtin") ?? undefined;
  const importInputRef = useRef<HTMLInputElement>(null);
  const categories = getCategoryDirectory(game);

  const onCategorySelect = (newValue: CategoryDefinition | null): void => {
    if (newValue) {
      setSearchParams({ builtin: newValue.fileName, game });
    }
  };

  const switchGame = (currentGame: string): void => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("game", currentGame);
    newParams.delete("builtin");
    newParams.delete("config");
    setSearchParams(newParams, { replace: true });
  };

  const onImport = onImportGenerator({
    game,
    modalAPI,
    setConfigInput,
  });

  const onShare = onShareGenerator({
    configInput,
    game,
    modalAPI,
    setSearchParams,
  });

  const onImportButton = (): void => {
    importInputRef.current?.click();
  };

  const toggleIconsOnChange = (e: ChangeEvent<HTMLInputElement>): void =>
    setIncludeIcons(e.target.checked);

  return (
    <div className="h-sidebar sticky top-12 flex w-2/5 flex-col items-center gap-4 rounded-sm bg-black/40 p-5">
      <h1>
        <img
          alt="HK Split Maker logo"
          className="h-auto w-full"
          id="logo"
          src={logo}
        />
      </h1>

      <HowToUse modalAPI={modalAPI} />

      <RadioCardGroup
        legend="Select game"
        name="game"
        onChange={switchGame}
        options={GAMES}
        value={game}
      />

      <div className="flex w-full flex-col gap-3">
        <Suspense fallback={<div>Loading category select...</div>}>
          <CategorySelect
            data={categories}
            disabled={splitOutputIsLoading}
            id="categories"
            onChange={onCategorySelect}
            value={getCategoryDefinition(categories, builtin ?? "") ?? null}
          />
        </Suspense>
        <span>or...</span>
        <input onChange={onImport} ref={importInputRef} type="file" />
        <Button
          disabled={splitOutputIsLoading}
          id="import"
          onClick={onImportButton}
        >
          Import splits
        </Button>
      </div>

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

      <div className="flex flex-wrap gap-3">
        <Button
          disabled={shareButtonDisabled || splitOutputIsLoading}
          id="share"
          onClick={onShare}
        >
          Share
        </Button>
        <Button disabled={downloadDisabled} id="download" onClick={onDownload}>
          Download
        </Button>
        <Button
          disabled={downloadDisabled}
          id="download-ils"
          onClick={onDownloadILs}
        >
          Download ILs
        </Button>
      </div>
      <CommitMessage />
    </div>
  );
}
