import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCurrentGame, useModal } from "../../hooks";
import Modal from "../Modal";
import InputPanel from "./InputPanel";
import OutputPanel from "./OutputPanel";
import { getInitialConfigJSON, useSplitGeneration } from "./split-maker-utils";

export default function SplitMaker(): ReactNode {
  const game = useCurrentGame();
  const [searchParams] = useSearchParams();
  const [configInput, setConfigInput] = useState("");
  const [includeIcons, setIncludeIcons] = useState(true);
  const modalAPI = useModal();

  // Load the initial config once on mount. The functional update keeps this from
  // clobbering a builtin or user edit that lands before the initial load resolves.
  // biome-ignore lint/correctness/useExhaustiveDependencies: mount-only
  useEffect(() => {
    let cancelled = false;
    // biome-ignore lint/nursery/noFloatingPromises: valid inside useEffect
    getInitialConfigJSON(game, searchParams).then((json) => {
      if (!cancelled) {
        setConfigInput((prev) => (prev === "" ? json : prev));
      }
    });
    return (): void => {
      cancelled = true;
    };
  }, []);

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
