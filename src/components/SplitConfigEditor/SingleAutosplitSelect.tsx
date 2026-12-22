import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import { LuPencil } from "react-icons/lu";
import { useCurrentGame } from "../../hooks";
import type { Config } from "../../lib/lss";
import { SUB_SPLIT_RE } from "../../lib/lss";
import {
  hkParseSplitsDefinitions,
  ssParseSplitsDefinitions,
} from "../../lib/splits";
import type { SplitWithCustomConfig } from "../SplitMaker/utils/getSplitsWithCustomConfig";
import Tooltip from "../Tooltip";
import AddAutosplit from "./AddAutosplit";
import DeleteAutosplit from "./DeleteAutosplit";
import MoveAnchor from "./MoveAnchor";
import SplitLabel from "./Splitlabel.tsx";
import SplitSelect from "./SplitSelect";
import type { SplitOption } from "./SplitSelectOption";
import ToggleSubsplit from "./ToggleSubsplit";

const hkSplitDefinitions = hkParseSplitsDefinitions();
const ssSplitDefinitions = ssParseSplitsDefinitions();

type SplitOptionWithSubsplit = SplitOption & {
  subsplit: boolean;
};

function useSplitOption(splitId: string): SplitOptionWithSubsplit | undefined {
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
  const game = useCurrentGame();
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
  split: SplitWithCustomConfig;
}

export default function SingleAutosplitSelect({
  disabled,
  id,
  index,
  onChange,
  parsedConfig,
  split,
}: Props): ReactNode {
  const splitId = split.splitId;
  const value = useSplitOption(splitId);
  const [isEditing, setIsEditing] = useState(false);
  const splitSelectOnChange = useCallback(
    (val: SplitOption | null): void => {
      if (!(parsedConfig.splitIds && val)) {
        return;
      }
      onChange({
        ...parsedConfig,
        splitIds: [
          ...parsedConfig.splitIds.slice(0, index),
          `${value?.subsplit ? "-" : ""}${val.value}`,
          ...parsedConfig.splitIds.slice(index + 1),
        ],
      });
    },
    [index, onChange, parsedConfig, value],
  );
  const name = value?.name ?? splitId;
  const startEditing = (): void => setIsEditing(true);
  const stopEditing = (): void => setIsEditing(false);
  const onSelectChange = (val: SplitOption | null): void => {
    splitSelectOnChange(val);
    stopEditing();
  };

  return (
    <div>
      <div className="flex min-h-14 cursor-grab items-center justify-between gap-4">
        <div className="flex w-full items-center">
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
            <div className="flex items-center gap-4">
              <SplitLabel group={value?.group} name={name} />
              <Tooltip content={`Edit ${name}`}>
                <button
                  aria-label={`Edit ${name}`}
                  className="rounded-full p-2 transition-all duration-200 hover:bg-white/30"
                  disabled={disabled}
                  onClick={startEditing}
                  type="button"
                >
                  <LuPencil />
                </button>
              </Tooltip>
              {split.name !== undefined && (
                <span className="text-primary-light desktop:text-lg">
                  {split.name}
                </span>
              )}
            </div>
          )}
        </div>
        <DeleteAutosplit
          index={index}
          name={name}
          onChange={onChange}
          parsedConfig={parsedConfig}
        />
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
