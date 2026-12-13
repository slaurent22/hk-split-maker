import type { ReactNode } from "react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ModalAPI } from "../../hooks";
import { useCurrentGame } from "../../hooks";
import InputPanel from "./InputPanel";
import { getInitialConfig, useSplitGeneration } from "./split-maker-utils";

interface Props {
  modalAPI: ModalAPI;
}

export default function SplitMaker({ modalAPI }: Props): ReactNode {
  const game = useCurrentGame();
  const [searchParams] = useSearchParams();
  const [configInput, setConfigInput] = useState(() =>
    JSON.stringify(getInitialConfig(game, searchParams), null, 4),
  );
  const [includeIcons, setIncludeIcons] = useState(true);

  const generation = useSplitGeneration({
    configInput,
    game,
    includeIcons,
    modalAPI,
  });

  return (
    <div id="input-output">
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
    </div>
  );
}
