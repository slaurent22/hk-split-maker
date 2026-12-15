import type { ReactNode } from "react";
import { useCallback } from "react";
import { LuCircleHelp } from "react-icons/lu";
import { useCurrentGame } from "../hooks";
import type { ModalAPI } from "../hooks/useModal";
import type { Game } from "../lib/game-param";
import Button from "./Buttons/Button";

const SPLITS_LINK: Record<Game, { href: string; text: string }> = {
  hollowknight: {
    href: "https://github.com/slaurent22/hk-split-maker/blob/main/src/asset/hollowknight/splits.json",
    text: "splits.json",
  },
  silksong: {
    href: "https://github.com/slaurent22/hk-split-maker/blob/main/src/asset/silksong/splits.json",
    text: "splits.json",
  },
};

function HelpModalMessage(props: { game: Game }): ReactNode {
  const link = SPLITS_LINK[props.game];
  return (
    <div className="space-y-2 text-start">
      <p>
        To use a built-in configuration, select a category from the "Pre-made
        Category" box. You can scroll or search within it. Click "Generate",
        then click "Download". Your lss file is now available.
      </p>
      <p>Detailed instructions for custom splits:</p>
      <ol className="list-inside list-decimal space-y-2">
        <li>
          Find the splits you want to use from the{" "}
          <a href={link.href} rel="noreferrer" target="_blank">
            {link.text}
          </a>{" "}
          file. For example, if you want to split on "Mask Fragment 4 (Upgrade)"
          , then use "Mask1" as the split id. As an easier alternative, use the
          "Add autosplit" select box. You can type to search or scroll within
          it. When you select an option, it will be added to the bottom of the
          "splitIds".
        </li>
        <li>
          List your desired splits in the "splitIds" section of the
          configuration.
        </li>
        <li>
          Timer will start automatically. The first splitId is the first
          segment. For a different start, specify a startTriggeringAutosplit.
        </li>
        <li>
          Mark a split as a subsplit by prefixing the name with a minus sign
          (-). These entries will get an autosplit and a segment name beginning
          with the minus sign, for use with the LiveSplit Subsplits layout
          component.
        </li>
        <li>
          Change the other configuration values as you see fit. But don't worry;
          these are easily changeable from LiveSplit later if needed!
        </li>
        <li>
          Click "Generate". The button will temporarily disable while in
          progress.
        </li>
        <li>
          Click "Download", and save the file to your computer. Open this file
          in LiveSplit via right click ➡ Open Splits ➡ From File'
        </li>
      </ol>
    </div>
  );
}

interface Props {
  modalAPI: ModalAPI;
}

export default function HowToUse({ modalAPI }: Props): ReactNode {
  const game = useCurrentGame();

  const showHelpModal = useCallback((): void => {
    modalAPI.showInfo({
      message: <HelpModalMessage game={game} />,
      size: "large",
      title: "HKSM instructions",
    });
  }, [modalAPI, game]);

  return (
    <Button id="help" onClick={showHelpModal} size="small" type="secondary">
      <LuCircleHelp aria-hidden="true" />
      How to use
    </Button>
  );
}
