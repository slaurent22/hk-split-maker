import type { ReactNode } from "react";
import { useCallback } from "react";
import { IoMdClose } from "react-icons/io";
import type { Config } from "../../lib/lss";
import Tooltip from "../Tooltip";

interface Props {
  index: number;
  name: string;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export default function DeleteAutosplit({
  index,
  name,
  onChange,
  parsedConfig,
}: Props): ReactNode {
  const deleteOnChange = useCallback((): void => {
    if (!parsedConfig.splitIds) {
      return;
    }
    onChange({
      ...parsedConfig,
      splitIds: [
        ...parsedConfig.splitIds.slice(0, index),
        ...parsedConfig.splitIds.slice(index + 1),
      ],
    });
  }, [index, onChange, parsedConfig]);
  return (
    <Tooltip content="Delete this autosplit">
      <button
        aria-label={`Delete ${name}`}
        className="rounded-full p-2 transition-all duration-200 hover:bg-white/30"
        onClick={deleteOnChange}
        type="button"
      >
        <IoMdClose aria-hidden={true} size="1em" />
      </button>
    </Tooltip>
  );
}
