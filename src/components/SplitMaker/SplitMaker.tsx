import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCurrentGame } from "../../hooks";
import type { ModalAPI } from "../../hooks/useModal";
import { getCategoryDirectory } from "../../lib/categories.ts";
import Configuration from "./Configuration.tsx";
import InputPanel from "./InputPanel";
import {
  getInitialConfig,
  loadBuiltin,
  onUserEditGenerator,
  useSplitGeneration,
} from "./split-maker-utils";

interface Props {
  modalAPI: ModalAPI;
}

export default function SplitMaker({ modalAPI }: Props): ReactNode {
  const game = useCurrentGame();
  const [searchParams, setSearchParams] = useSearchParams();
  const [configInput, setConfigInput] = useState(() =>
    JSON.stringify(getInitialConfig(game, searchParams), null, 4),
  );
  const [includeIcons, setIncludeIcons] = useState(true);
  const [configInputIsLoading, setConfigInputIsLoading] = useState(false);
  const [shareButtonDisabled, setShareButtonDisabled] = useState(true);
  const builtin = searchParams.get("builtin") ?? undefined;
  const categories = getCategoryDirectory(game);

  const generation = useSplitGeneration({
    configInput,
    game,
    includeIcons,
    modalAPI,
  });

  const downloadDisabled =
    generation.splitOutput.length === 0 ||
    generation.splitOutputIsLoading ||
    generation.downloadButtonsDisabled;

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

  // Called only by the editor
  const onUserEdit = onUserEditGenerator({
    game,
    setConfigInput,
    setSearchParams,
    setShareButtonDisabled,
  });

  return (
    <div className="flex min-h-0 flex-1 gap-8">
      <Configuration
        configInput={configInput}
        downloadDisabled={downloadDisabled}
        game={game}
        includeIcons={includeIcons}
        modalAPI={modalAPI}
        onDownload={generation.onDownload}
        onDownloadILs={generation.onDownloadILs}
        setConfigInput={setConfigInput}
        setIncludeIcons={setIncludeIcons}
        shareButtonDisabled={shareButtonDisabled}
        splitOutputIsLoading={generation.splitOutputIsLoading}
      />
      <div className="w-full rounded-sm bg-black/30 p-8">
        <InputPanel
          configInput={configInput}
          configInputIsLoading={configInputIsLoading}
          game={game}
          modalAPI={modalAPI}
          onSubmit={generation.onSubmit}
          onUserEdit={onUserEdit}
          setConfigInput={setConfigInput}
          splitOutputIsLoading={generation.splitOutputIsLoading}
        />
      </div>
    </div>
  );
}
