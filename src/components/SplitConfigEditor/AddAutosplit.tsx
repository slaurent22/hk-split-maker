import type { ReactNode } from "react";
import { useCallback } from "react";
import { TiPlus } from "react-icons/ti";
import { useCurrentGame } from "../../hooks";
import type { Config } from "../../lib/lss";

interface Props {
  index: number;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export default function AddAutosplit({
  parsedConfig,
  onChange,
  index,
}: Props): ReactNode {
  const game = useCurrentGame();
  const defaultSplit =
    game === "hollowknight"
      ? { splitId: "AbyssShriek" }
      : { splitId: "SilkSpear" };
  const addOnChange = useCallback((): void => {
    if (!parsedConfig.splits) {
      return;
    }
    onChange({
      ...parsedConfig,
      splits: [
        ...parsedConfig.splits.slice(0, index + 1),
        defaultSplit,
        ...parsedConfig.splits.slice(index + 1),
      ],
    });
  }, [parsedConfig, index, onChange, defaultSplit]);
  return (
    <div style={{ alignItems: "center", display: "flex" }}>
      <TiPlus onClick={addOnChange} size="1em" style={{ cursor: "pointer" }} />
      <span>Add autosplit</span>
    </div>
  );
}
