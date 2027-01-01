import type { ReactNode } from "react";
import { useCallback } from "react";
import { LuArrowLeftToLine, LuArrowRightToLine } from "react-icons/lu";
import { cn } from "../../lib/cn.ts";
import type { Config, Split } from "../../lib/lss.ts";
import Tooltip from "../Tooltip.tsx";

interface Props {
  index: number;
  name: string;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
  split: Split;
  subsplit?: boolean;
}

export default function ToggleSubsplit({
  index,
  name,
  onChange,
  parsedConfig,
  split,
  subsplit,
}: Props): ReactNode {
  const Component = subsplit ? LuArrowLeftToLine : LuArrowRightToLine;
  const tooltip = subsplit ? "Convert to normal split" : "Convert to subsplit";
  const toggleOnClick = useCallback((): void => {
    if (!parsedConfig.splits) {
      return;
    }
    const { id: splitId, ...rest } = split;
    const toggledSplitId = subsplit ? splitId.slice(1) : `-${splitId}`;
    const toggledSplit = { id: toggledSplitId, ...rest };
    onChange({
      ...parsedConfig,
      splits: [
        ...parsedConfig.splits.slice(0, index),
        toggledSplit,
        ...parsedConfig.splits.slice(index + 1),
      ],
    });
  }, [index, parsedConfig, onChange, split, subsplit]);
  return (
    <Tooltip content={tooltip}>
      <button
        aria-label={`Subsplit ${name}`}
        aria-pressed={subsplit ?? false}
        className={cn(
          subsplit ? "ml-4 lg:ml-8" : "",
          "shrink-0 rounded-full p-2 transition-all duration-200 hover:bg-white/30",
        )}
        onClick={toggleOnClick}
        type="button"
      >
        <Component aria-hidden={true} size="1em" />
      </button>
    </Tooltip>
  );
}
