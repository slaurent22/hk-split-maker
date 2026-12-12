import type { ReactNode } from "react";
import logo from "../asset/image/logo.png";
import { useModal } from "../hooks";
import Button from "./Buttons/Button.tsx";
import Modal from "./Modal.tsx";

export default function Header(): ReactNode {
  const modalAPI = useModal();

  const showHelpModal = (): void => {
    modalAPI.showInfo(
      "Hollow knight instructions",
      'To use a built-in configuration, select a category from the "Pre-made Category" box. You can scroll or search within it. Click "Generate", then click "Download". Your lss file is now available.\n' +
        "\n" +
        "Detailed instructions for custom splits:\n" +
        "\n" +
        'Find the splits you want to use from the splits.json file. For example, if you want to split on "Mask Fragment 4 (Upgrade)" , then use "Mask1" as the split id. As an easier alternative, use the "Add autosplit" select box. You can type to search or scroll within it. When you select an option, it will be added to the bottom of the "splitIds".\n' +
        'List your desired splits in the "splitIds" section of the configuration.\n' +
        "Timer will start automatically. The first splitId is the first segment. For a different start, specify a startTriggeringAutosplit.\n" +
        "Mark a split as a subsplit by prefixing the name with a minus sign (-). These entries will get an autosplit and a segment name beginning with the minus sign, for use with the LiveSplit Subsplits layout component.\n" +
        "Change the other configuration values as you see fit. But don't worry; these are easily changeable from LiveSplit later if needed!\n" +
        'Click "Generate". The button will temporarily disable while in progress.\n' +
        'Click "Download", and save the file to your computer. Open this file in LiveSplit via right click ➡ Open Splits ➡ From File',
    );
  };

  return (
    <div id="app">
      <Modal modal={modalAPI.modal} onClose={modalAPI.closeModal} />
      <header className="flex justify-between w-full items-center">
        <h1>
          <img alt="HK Split Maker logo" id="logo" src={logo} />
        </h1>
        <Button id="help" onClick={showHelpModal} type="ghost">
          Help
        </Button>
      </header>
    </div>
  );
}
