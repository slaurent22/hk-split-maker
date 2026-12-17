import type { ReactNode } from "react";
import { useCallback } from "react";
import { LuPlus } from "react-icons/lu";
import type { Config } from "../../lib/lss";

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
    onChange({
      ...parsedConfig,
      splitIds: ["AbyssShriek"],
    });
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
