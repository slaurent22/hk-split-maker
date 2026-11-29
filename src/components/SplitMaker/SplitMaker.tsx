import type { ReactNode } from "react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCurrentGame, useModal } from "../../hooks";
import Modal from "../Modal";
import InputPanel from "./InputPanel";
import OutputPanel from "./OutputPanel";
import { getInitialConfig, useSplitGeneration } from "./split-maker-utils";

export default function SplitMaker(): ReactNode {
  const game = useCurrentGame();
  const [searchParams] = useSearchParams();
  const [configInput, setConfigInput] = useState(() =>
    JSON.stringify(getInitialConfig(game, searchParams), null, 4),
  );
  const [includeIcons, setIncludeIcons] = useState(true);
  const modalAPI = useModal();

  const generation = useSplitGeneration({
    configInput,
    game,
    includeIcons,
    modalAPI,
  });

  return (
    <div id="input-output">
      <Modal modal={modalAPI.modal} onClose={modalAPI.closeModal} />
      <InputPanel
        configInput={configInput}
        game={game}
        includeIcons={includeIcons}
        modalAPI={modalAPI}
        onSubmit={generation.onSubmit}
        setConfigInput={setConfigInput}
        setIncludeIcons={setIncludeIcons}
        splitOutputIsLoading={generation.splitOutputIsLoading}
      />
      <OutputPanel
        downloadButtonsDisabled={generation.downloadButtonsDisabled}
        onDownload={generation.onDownload}
        onDownloadILs={generation.onDownloadILs}
        onSplitOutputChange={generation.onSplitOutputChange}
        splitOutput={generation.splitOutput}
        splitOutputIsLoading={generation.splitOutputIsLoading}
      />
    </div>
  );
}
