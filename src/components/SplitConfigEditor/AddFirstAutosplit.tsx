import type { ReactNode } from "react";
import { useCallback } from "react";
import { LuPlus } from "react-icons/lu";
import type { Config } from "../../lib/lss.ts";

interface Props {
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export default function AddFirstAutosplit({
  parsedConfig,
  onChange,
}: Props): ReactNode {
  const addOnChange = useCallback((): void => {
    if (!parsedConfig) {
      return;
    }
    const { splits, ...rest } = parsedConfig;
    if (splits) {
      onChange({
        splits: [{ id: "AbyssShriek" }, ...splits],
        ...rest,
      });
    } else {
      onChange({ splits: [{ id: "AbyssShriek" }], ...rest });
    }
  }, [parsedConfig, onChange]);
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
