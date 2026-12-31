import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import { LuPencil, LuPlay } from "react-icons/lu";
import { useCurrentGame } from "../../hooks";
import { cn } from "../../lib/cn";
import type { Config, Split } from "../../lib/lss";
import { SUB_SPLIT_RE } from "../../lib/lss";
import {
  hkParseSplitsDefinitions,
  ssParseSplitsDefinitions,
} from "../../lib/splits";
import Tooltip from "../Tooltip";
import AddAutosplit from "./AddAutosplit";
import DeleteAutosplit from "./DeleteAutosplit";
import MoveAnchor from "./MoveAnchor";
import RenameSplit from "./RenameSplit";
import SplitLabel from "./Splitlabel.tsx";
import SplitSelect from "./SplitSelect";
import type { SplitOption } from "./SplitSelectOption";
import ToggleSubsplit from "./ToggleSubsplit";

const hkSplitDefinitions = hkParseSplitsDefinitions();
const ssSplitDefinitions = ssParseSplitsDefinitions();

type SplitOptionWithSubsplit = SplitOption & {
  subsplit: boolean;
};

export function useSplitOption(
  splitId: string | undefined,
): SplitOptionWithSubsplit | undefined {
  const game = useCurrentGame();
  if (!splitId) {
    return undefined;
  }
  let autosplitId = splitId;
  let subsplit = false;
  const subSplitMatch = SUB_SPLIT_RE.exec(autosplitId);
  if (subSplitMatch) {
    if (!subSplitMatch.groups) {
      throw new Error(`Failed to parse name out of "${splitId}"`);
    }
    autosplitId = subSplitMatch.groups.name;
    subsplit = true;
  }
  const splitDefinitions =
    game === "hollowknight" ? hkSplitDefinitions : ssSplitDefinitions;
  const split = splitDefinitions.get(autosplitId);
  if (!split) {
    return undefined;
  }
  return {
    group: split.group,
    label: split.description,
    name: split.name,
    subsplit,
    tooltip: split.tooltip,
    value: split.id,
  };
}

interface Props {
  disabled: boolean;
  id: string;
  index: number;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
  split: Split;
}

export default function SingleAutosplitSelect({
  disabled,
  id,
  index,
  onChange,
  parsedConfig,
  split,
}: Props): ReactNode {
  const game = useCurrentGame();
  const isStartTrigger = game === "silksong" && index === 0;
  const splitId = split.id;
  const value = useSplitOption(splitId);
  const [isEditing, setIsEditing] = useState(false);
  const splitSelectOnChange = useCallback(
    (val: SplitOption | null): void => {
      if (!(parsedConfig.splits && val)) {
        return;
      }
      onChange({
        ...parsedConfig,
        splits: [
          ...parsedConfig.splits.slice(0, index),
          {
            ...split,
            id: `${value?.subsplit ? "-" : ""}${val.value}`,
          },
          ...parsedConfig.splits.slice(index + 1),
        ],
      });
    },
    [index, onChange, parsedConfig, split, value],
  );
  const name = value?.name ?? splitId;
  const startEditing = (): void => setIsEditing(true);
  const stopEditing = (): void => setIsEditing(false);
  const onSelectChange = (val: SplitOption | null): void => {
    console.log("onSelectChange (SingleAutosplitSelect): ", val);
    splitSelectOnChange(val);
    stopEditing();
  };

  if (isStartTrigger) {
    return (
      <div>
        <div className="border-primary-light relative my-2 flex min-h-16 cursor-grab items-center gap-1 rounded-lg border-l-4 bg-white/5 py-2 lg:gap-2">
          <MoveAnchor />
          <span className="shrink-0 p-2">
            <LuPlay aria-hidden={true} className="text-primary-light" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-primary-light text-sm">Start timer on</span>
            {isEditing ? (
              <SplitSelect
                autoFocus={true}
                defaultMenuIsOpen={true}
                disabled={disabled}
                id={id}
                onBlur={stopEditing}
                onChange={onSelectChange}
                value={value}
              />
            ) : (
              <div className="flex min-w-0 items-center gap-4">
                <SplitLabel group={value?.group} name={name} />
                <Tooltip content="Change start trigger">
                  <button
                    aria-label={`Change start trigger, currently ${name}`}
                    className="shrink-0 rounded-full p-2 transition-all duration-200 hover:bg-white/30 max-lg:absolute max-lg:top-0 max-lg:right-0"
                    disabled={disabled}
                    onClick={startEditing}
                    type="button"
                  >
                    <LuPencil />
                  </button>
                </Tooltip>
              </div>
            )}
          </div>
        </div>
        <AddAutosplit
          index={index}
          label={`Add split after ${name}`}
          onChange={onChange}
          parsedConfig={parsedConfig}
        />
      </div>
    );
  }

  return (
    <div>
      <div
        className={cn(
          "relative flex min-h-16 cursor-grab items-center justify-between gap-1 lg:min-h-14 lg:gap-4",
          isEditing && "my-2.5 min-h-11 lg:my-1.5 lg:min-h-11",
        )}
      >
        <div className="flex w-full min-w-0 items-center gap-1 max-lg:*:static! lg:gap-2">
          <MoveAnchor />
          <ToggleSubsplit
            index={index}
            name={name}
            onChange={onChange}
            parsedConfig={parsedConfig}
            subsplit={value?.subsplit}
          />
          {isEditing ? (
            <SplitSelect
              autoFocus={true}
              defaultMenuIsOpen={true}
              disabled={disabled}
              id={id}
              onBlur={stopEditing}
              onChange={onSelectChange}
              value={value}
            />
          ) : (
            <div className="flex min-w-0 flex-col lg:flex-row lg:items-center lg:gap-4">
              <SplitLabel group={value?.group} name={name} />
              <Tooltip content={`Edit ${name}`}>
                <button
                  aria-label={`Edit ${name}`}
                  className="shrink-0 rounded-full p-2 transition-all duration-200 hover:bg-white/30 max-lg:absolute max-lg:top-0 max-lg:right-0"
                  disabled={disabled}
                  onClick={startEditing}
                  type="button"
                >
                  <LuPencil />
                </button>
              </Tooltip>
              <RenameSplit
                disabled={disabled}
                index={index}
                label={name}
                onChange={onChange}
                parsedConfig={parsedConfig}
              />
            </div>
          )}
        </div>
        <div className={cn(!isEditing && "max-lg:self-end")}>
          <DeleteAutosplit
            index={index}
            name={name}
            onChange={onChange}
            parsedConfig={parsedConfig}
          />
        </div>
      </div>
      <AddAutosplit
        index={index}
        label={`Add split after ${name}`}
        onChange={onChange}
        parsedConfig={parsedConfig}
      />
    </div>
  );
}
