import type { ReactNode } from "react";
import { useCallback } from "react";
import { LuPlus } from "react-icons/lu";
import type { Config } from "../../lib/lss.ts";
import { DEFAULT_SPLIT } from "./AddAutosplit.tsx";

interface Props {
  onAdd: (newIndex: number) => void;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export default function AddFirstAutosplit({
  parsedConfig,
  onChange,
  onAdd,
}: Props): ReactNode {
  const addOnChange = useCallback((): void => {
    if (!parsedConfig) {
      return;
    }
    const { splits, ...rest } = parsedConfig;
    if (splits) {
      onChange({
        splits: [DEFAULT_SPLIT, ...splits],
        ...rest,
      });
    } else {
      onChange({ splits: [DEFAULT_SPLIT], ...rest });
    }
    onAdd(0);
  }, [parsedConfig, onChange, onAdd]);
  return (
    <button
      className="flex items-center gap-1"
      onClick={addOnChange}
      type="button"
    >
      <LuPlus size="1.5em" />
      <span className="text-lg">Add autosplit</span>
    </button>
  );
}
