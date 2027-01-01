import type { ReactNode } from "react";
import { useCallback } from "react";
import { LuX } from "react-icons/lu";
import type { Config } from "../../lib/lss.ts";
import Tooltip from "../Tooltip.tsx";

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
    if (!parsedConfig.splits) {
      return;
    }
    onChange({
      ...parsedConfig,
      splits: [
        ...parsedConfig.splits.slice(0, index),
        ...parsedConfig.splits.slice(index + 1),
      ],
    });
  }, [index, onChange, parsedConfig]);
  return (
    <Tooltip content="Delete this autosplit">
      <button
        aria-label={`Delete ${name}`}
        className="shrink-0 rounded-full p-2 transition-all duration-200 hover:bg-white/30"
        onClick={deleteOnChange}
        type="button"
      >
        <LuX aria-hidden={true} size="1em" />
      </button>
    </Tooltip>
  );
}
