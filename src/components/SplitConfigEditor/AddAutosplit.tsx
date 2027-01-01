import type { ReactNode } from "react";
import { useCallback } from "react";
import { LuCirclePlus } from "react-icons/lu";
import type { Config } from "../../lib/lss.ts";
import Tooltip from "../Tooltip.tsx";

interface Props {
  index: number;
  label: string;
  onAdd: (newIndex: number) => void;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export const DEFAULT_SPLIT = { id: "" };

export default function AddAutosplit({
  parsedConfig,
  onChange,
  index,
  label,
  onAdd,
}: Props): ReactNode {
  const addOnChange = useCallback((): void => {
    if (!parsedConfig.splits) {
      return;
    }
    onChange({
      ...parsedConfig,
      splits: [
        ...parsedConfig.splits.slice(0, index + 1),
        DEFAULT_SPLIT,
        ...parsedConfig.splits.slice(index + 1),
      ],
    });
    onAdd(index + 1);
  }, [parsedConfig, index, onChange, onAdd]);
  return (
    <div className="flex w-full items-center gap-2">
      <div className="bg-primary/40 h-0.5 w-full rounded-full" />
      <Tooltip content={label}>
        <button
          aria-label={label}
          className="text-primary-light flex w-fit items-center transition-all hover:rotate-12"
          onClick={addOnChange}
          type="button"
        >
          <LuCirclePlus aria-hidden={true} size="1.5em" />
        </button>
      </Tooltip>
      <div className="bg-primary/40 h-0.5 w-full rounded-full" />
    </div>
  );
}
