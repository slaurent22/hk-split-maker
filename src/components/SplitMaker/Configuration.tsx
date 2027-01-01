import type { ChangeEvent, Dispatch, ReactNode, SetStateAction } from "react";
import { lazy, Suspense, useRef } from "react";
import { LuDownload, LuShare2, LuUpload } from "react-icons/lu";
import { useSearchParams } from "react-router-dom";
import hollowKnight from "../../asset/image/hollowknight.png";
import logo from "../../asset/image/logo.png";
import silksong from "../../asset/image/silksong.png";
import type { ModalAPI } from "../../hooks/useModal.tsx";
import type { CategoryDefinition } from "../../lib/categories.ts";
import { getCategoryDirectory } from "../../lib/categories.ts";
import { cn } from "../../lib/cn.ts";
import type { Game } from "../../lib/game-param.ts";
import { DEFAULT_GAME, parseGameParam } from "../../lib/game-param.ts";
import { buildSplitsFileName } from "../../lib/lss.ts";
import Button from "../Buttons/Button.tsx";
import CommitMessage from "../CommitMessage.tsx";
import ExternalLink from "../ExternalLink.tsx";
import HowToUse from "../HowToUse.tsx";
import type { RadioCardOption } from "../RadioCardGroup.tsx";
import RadioCardGroup from "../RadioCardGroup.tsx";
import downloadILs from "./utils/downloadILs.ts";
import downloadSplits from "./utils/downloadSplits.ts";
import generateLss from "./utils/generateLss.ts";
import generateShareUrl from "./utils/generateShareUrl.ts";
import getCategoryDefinition from "./utils/getCategoryDefinition.ts";
import getInitialConfigJSON from "./utils/getInitialConfigJSON.ts";
import onImportGenerator from "./utils/onImportGenerator.ts";
import tryParseConfig from "./utils/tryParseConfig.ts";

const CategorySelect = lazy(() => import("../CategorySelect/index.ts"));

const GAMES: Array<RadioCardOption> = [
  {
    imageAlt: "Hollow Knight icon",
    imageSrc: hollowKnight,
    label: "Hollow Knight",
    value: "hollowknight",
  },
  {
    imageAlt: "Silksong icon",
    imageSrc: silksong,
    label: "Silksong",
    value: "silksong",
  },
];

interface Props {
  configInput: string;
  game: Game;
  includeIcons: boolean;
  isDownloadLoading: boolean;
  modalAPI: ModalAPI;
  setConfigInput: Dispatch<SetStateAction<string>>;
  setConfigInputIsLoading: Dispatch<SetStateAction<boolean>>;
  setIncludeIcons: Dispatch<SetStateAction<boolean>>;
  setIsDownloadLoading: Dispatch<SetStateAction<boolean>>;
  shareButtonDisabled: boolean;
}

export default function Configuration({
  game,
  configInput,
  includeIcons,
  modalAPI,
  setConfigInput,
  setConfigInputIsLoading,
  setIncludeIcons,
  shareButtonDisabled,
  isDownloadLoading,
  setIsDownloadLoading,
}: Props): ReactNode {
  const [searchParams, setSearchParams] = useSearchParams();
  const builtin = searchParams.get("builtin") ?? undefined;
  const importInputRef = useRef<HTMLInputElement>(null);
  const categories = getCategoryDirectory(game);

  const onCategorySelect = (newValue: CategoryDefinition | null): void => {
    if (newValue) {
      // biome-ignore assist/source/useSortedKeys: search params order
      setSearchParams({ game, builtin: newValue.fileName });
    }
  };

  const switchGame = (nextGame: string): void => {
    const parsedGame = parseGameParam(nextGame) ?? DEFAULT_GAME;

    const newParams = new URLSearchParams(searchParams);
    newParams.set("game", parsedGame);
    newParams.delete("builtin");
    newParams.delete("config");
    setConfigInput("{}");
    setConfigInputIsLoading(true);
    // biome-ignore lint/nursery/noFloatingPromises: intentional
    getInitialConfigJSON(parsedGame, newParams)
      .then(setConfigInput)
      .finally(() => {
        setConfigInputIsLoading(false);
      });

    setSearchParams(newParams, { replace: true });
  };

  const onImport = onImportGenerator({
    game,
    modalAPI,
    setConfigInput,
  });

  const onShare = (): void => {
    generateShareUrl({ configInput, game, modalAPI, setSearchParams });
  };

  const onImportButton = (): void => {
    importInputRef.current?.click();
  };

  const toggleIconsOnChange = (e: ChangeEvent<HTMLInputElement>): void =>
    setIncludeIcons(e.target.checked);

  function withDownloadLoading(
    procedure: () => Promise<void> | void,
  ): () => Promise<void> {
    return async () => {
      setIsDownloadLoading(true);
      try {
        await procedure();
      } catch (e) {
        console.error(e);
      } finally {
        setIsDownloadLoading(false);
      }
    };
  }

  const onDownload = withDownloadLoading(async (): Promise<void> => {
    const generateResult = await generateLss({
      configInput,
      game,
      includeIcons,
    });
    if (generateResult.success) {
      if (generateResult.warning) {
        modalAPI.showInfo({
          message: generateResult.warning,
          title: "Generation Warning",
        });
      }

      const fileName = buildSplitsFileName(tryParseConfig(configInput));
      downloadSplits({
        fileName,
        splits: generateResult.splits,
      });
    } else {
      modalAPI.showError({
        message: generateResult.error,
        title: "Generation Failed",
      });
    }
  });

  const onDownloadILs = withDownloadLoading(async (): Promise<void> => {
    const config = tryParseConfig(configInput);
    if (!config) {
      modalAPI.showError({
        message:
          "Failed to parse config as JSON. If you manually edited the JSON configuration, check for editor errors.",
        title: "Generation Error",
      });
      return;
    }

    const downloadILResult = await downloadILs({
      config,
      game,
      includeIcons,
    });

    if (!downloadILResult) {
      modalAPI.showError({
        message:
          "Failed to create ILs pack. The error has been logged to console.error",
        title: "Export Failed",
      });
    }
  });

  const onShowHelp = (): void => {
    console.log("foo");
    modalAPI.showInfo({
      message: (
        <>
          Join the&nbsp;
          <ExternalLink href="https://discord.gg/3JtHPsBjHD">
            Hollow Knight Speedrun Community Discord
          </ExternalLink>{" "}
          server and ask in <span className="font-mono">#hk-tech-support</span>{" "}
          or <span className="font-mono">#silk-tech-support</span>.
        </>
      ),
      title: "Need help?",
    });
  };

  return (
    <div
      className={cn(
        "bg-frosted top-6 flex flex-col items-center gap-4 rounded-sm p-5",
        "desktop:gap-6 desktop:sticky desktop:min-h-[calc(100dvh-6rem)] desktop:self-start desktop:w-2/5",
      )}
    >
      <h1>
        <img
          alt="HK Split Maker logo"
          className="desktop:w-full h-auto w-52"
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
            disabled={isDownloadLoading}
            id="categories"
            onChange={onCategorySelect}
            value={getCategoryDefinition(categories, builtin ?? "") ?? null}
          />
        </Suspense>
        <p className="mx-auto">or...</p>
        <input
          className="hidden"
          onChange={onImport}
          ref={importInputRef}
          type="file"
        />
        <Button
          disabled={isDownloadLoading}
          id="import"
          onClick={onImportButton}
          size="small"
          type="secondary"
        >
          <LuUpload aria-hidden="true" />
          Import splits
        </Button>
      </div>

      <div className="bg-primary/40 h-0.5 w-full rounded-full" />
      <div className="flex items-center gap-2">
        <input
          checked={includeIcons}
          disabled={isDownloadLoading}
          id="generate-icons-toggle"
          onChange={toggleIconsOnChange}
          type="checkbox"
        />
        <label htmlFor="generate-icons-toggle">
          Include icons with splits?
        </label>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button disabled={isDownloadLoading} id="download" onClick={onDownload}>
          <LuDownload />
          Download
        </Button>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button
          disabled={isDownloadLoading}
          id="download-ils"
          onClick={onDownloadILs}
          size="small"
          type="secondary"
        >
          <LuDownload />
          Download ILs
        </Button>
        <Button
          disabled={shareButtonDisabled || isDownloadLoading}
          id="share"
          onClick={onShare}
          size="small"
          type="secondary"
        >
          <LuShare2 />
          Share
        </Button>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <CommitMessage />
        <button
          className="text-sm underline"
          onClick={onShowHelp}
          type="button"
        >
          Need help?
        </button>
      </div>
    </div>
  );
}
