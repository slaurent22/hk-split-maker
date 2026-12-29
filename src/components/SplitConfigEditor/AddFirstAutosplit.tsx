import type { ReactNode } from "react";
import { useCallback } from "react";
import { TiPlus } from "react-icons/ti";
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
    const { splits, ...rest } = parsedConfig;
    if (splits) {
      onChange({
        splits: [{ splitId: "AbyssShriek" }, ...splits],
        ...rest,
      });
    } else {
      onChange({ splits: [{ splitId: "AbyssShriek" }], ...rest });
    }
  }, [parsedConfig, onChange]);
  return (
    <div style={{ alignItems: "center", display: "flex" }}>
      <TiPlus
        onClick={addOnChange}
        size="1.5em"
        style={{ cursor: "pointer" }}
      />
      <span style={{ fontSize: "1.5em" }}>Add autosplit</span>
    </div>
  );
}
