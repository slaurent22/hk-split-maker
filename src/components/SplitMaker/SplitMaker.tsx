import type { ReactNode } from "react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCurrentGame, useModal } from "../../hooks";
import type { Config } from "../../lib/lss";
import Modal from "../Modal";
import InputPanel from "./InputPanel";
import OutputPanel from "./OutputPanel";
import {
  getInitialConfig,
  onDownloadGenerator,
  onDownloadILsGenerator,
  onSubmitGenerator,
} from "./split-maker-utils";

export default function SplitMaker(): ReactNode {
  const game = useCurrentGame();
  const [searchParams] = useSearchParams();
  const [configInput, setConfigInput] = useState(() =>
    JSON.stringify(getInitialConfig(game, searchParams), null, 4),
  );

  const [splitOutput, setSplitOutput] = useState("");
  const [splitOutputIsLoading, setSplitOutputIsLoading] = useState(false);
  const [splitConfig, setSplitConfig] = useState<Config | null>(null);
  const [downloadButtonsDisabled, setDownloadButtonsDisabled] = useState(false);
  const [includeIcons, setIncludeIcons] = useState(true);
  const modalAPI = useModal();

  const onSplitOutputChange = (value: string | undefined): void => {
    setSplitOutput(value ?? "");
  };

  const onSubmit = onSubmitGenerator({
    configInput,
    game,
    includeIcons,
    modalAPI,
    setSplitConfig,
    setSplitOutput,
    setSplitOutputIsLoading,
  });

  const onDownload = onDownloadGenerator(splitOutput, configInput);

  const onDownloadILs = onDownloadILsGenerator({
    game,
    includeIcons,
    modalAPI,
    setDownloadButtonsDisabled,
    splitConfig,
  });

  return (
    <div id="input-output">
      <Modal modal={modalAPI.modal} onClose={modalAPI.closeModal} />
      <InputPanel
        configInput={configInput}
        game={game}
        includeIcons={includeIcons}
        modalAPI={modalAPI}
        onSubmit={onSubmit}
        setConfigInput={setConfigInput}
        setIncludeIcons={setIncludeIcons}
        splitOutputIsLoading={splitOutputIsLoading}
      />
      <OutputPanel
        downloadButtonsDisabled={downloadButtonsDisabled}
        onDownload={onDownload}
        onDownloadILs={onDownloadILs}
        onSplitOutputChange={onSplitOutputChange}
        splitOutput={splitOutput}
        splitOutputIsLoading={splitOutputIsLoading}
      />
    </div>
  );
}
