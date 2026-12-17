import type { ReactNode } from "react";
import { useCallback } from "react";
import { LuCirclePlus } from "react-icons/lu";
import { useCurrentGame } from "../../hooks";
import type { Config } from "../../lib/lss";
import Tooltip from "../Tooltip";

interface Props {
  index: number;
  name: string;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export default function AddAutosplit({
  parsedConfig,
  onChange,
  index,
  name,
}: Props): ReactNode {
  const game = useCurrentGame();
  const defaultSplit = game === "hollowknight" ? "AbyssShriek" : "SilkSpear";
  const addOnChange = useCallback((): void => {
    if (!parsedConfig.splitIds) {
      return;
    }
    onChange({
      ...parsedConfig,
      splitIds: [
        ...parsedConfig.splitIds.slice(0, index + 1),
        defaultSplit,
        ...parsedConfig.splitIds.slice(index + 1),
      ],
    });
  }, [parsedConfig, index, onChange, defaultSplit]);
  return (
    <div className="flex w-full items-center gap-2">
      <div className="bg-primary/40 h-0.5 w-full rounded-full" />
      <Tooltip content={`Add split after ${name}`}>
        <button
          aria-label={`Add split after ${name}`}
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
