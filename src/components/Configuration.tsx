import type { ReactNode } from "react";
import { Suspense } from "react";
import { useSearchParams } from "react-router-dom";
import hollowKnight from "../asset/image/hollowknight.png";
import logo from "../asset/image/logo.png";
import silksong from "../asset/image/silksong.png";
import { useCurrentGame } from "../hooks";
import type { CategoryDefinition } from "../lib/categories.ts";
import { getCategoryDirectory } from "../lib/categories.ts";
import type { Game } from "../lib/game-param.ts";
import Button from "./Buttons/Button.tsx";
import CategorySelect from "./CategorySelect";
import RadioCardGroup from "./RadioCardGroup.tsx";
import { getCategoryDefinition } from "./SplitMaker/split-maker-utils.ts";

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

export default function Configuration(): ReactNode {
  const currentGame = useCurrentGame();

  const [searchParams, setSearchParams] = useSearchParams();
  const builtin = searchParams.get("builtin") ?? undefined;

  const categories = getCategoryDirectory(currentGame);

  const onCategorySelect = (newValue: CategoryDefinition | null): void => {
    if (newValue) {
      setSearchParams({ builtin: newValue.fileName, currentGame });
    }
  };

  const switchGame = (game: string): void => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("game", game);
    newParams.delete("builtin");
    newParams.delete("config");
    setSearchParams(newParams, { replace: true });
  };

  // TODO: move functionalities
  const download = (): void => {
    console.log("Download");
  };

  const share = (): void => {
    console.log("Share");
  };

  const importSplits = (): void => {
    console.log("Import Splits");
  };

  return (
    <div className="p-5 bg-black/40 w-[40%] rounded-sm flex flex-col justify-between gap-4 items-center">
      <h1>
        <img
          alt="HK Split Maker logo"
          className="w-full h-auto"
          id="logo"
          src={logo}
        />
      </h1>
      <RadioCardGroup
        legend="Select game"
        name="game"
        onChange={switchGame}
        options={GAMES}
        value={currentGame}
      />

      <div className="flex gap-3 flex-col">
        <Button id="import" onClick={importSplits}>
          Import splits
        </Button>
        <span>or...</span>
        <Suspense fallback={<div>Loading category select...</div>}>
          <CategorySelect
            data={categories}
            disabled={false}
            id="categories"
            onChange={onCategorySelect}
            value={getCategoryDefinition(categories, builtin ?? "") ?? null}
          />
        </Suspense>
      </div>

      <div className="flex gap-3">
        <Button id="share" onClick={share}>
          Share
        </Button>
        <Button id="download" onClick={download}>
          Download
        </Button>
      </div>
    </div>
  );
}
