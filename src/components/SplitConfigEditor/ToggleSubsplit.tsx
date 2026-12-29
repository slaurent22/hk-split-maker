import type { ReactNode } from "react";
import { useCallback } from "react";
import { TiArrowMaximise, TiArrowMinimise } from "react-icons/ti";
import type { Config } from "../../lib/lss";
import Tooltip from "../Tooltip";

interface Props {
  index: number;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
  subsplit?: boolean;
}

export default function ToggleSubsplit({
  index,
  subsplit,
  parsedConfig,
  onChange,
}: Props): ReactNode {
  const Component = subsplit ? TiArrowMaximise : TiArrowMinimise;
  const tooltip = subsplit ? "Convert to normal split" : "Convert to subsplit";
  const toggleOnClick = useCallback((): void => {
    if (!parsedConfig.splits) {
      return;
    }
    const { splitId, ...rest } = parsedConfig.splits[index];
    const toggledSplitId = subsplit ? splitId.slice(1) : `-${splitId}`;
    const toggledSplit = { splitId: toggledSplitId, ...rest };
    onChange({
      ...parsedConfig,
      splits: [
        ...parsedConfig.splits.slice(0, index),
        toggledSplit,
        ...parsedConfig.splits.slice(index + 1),
      ],
    });
  }, [index, parsedConfig, onChange, subsplit]);
  return (
    <Tooltip content={tooltip}>
      <Component
        onClick={toggleOnClick}
        size="1.5em"
        style={{ cursor: "pointer" }}
      />
    </Tooltip>
  );
}
