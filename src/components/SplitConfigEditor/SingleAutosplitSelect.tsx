import type { ReactNode } from "react";
import { useCallback } from "react";
import { useCurrentGame } from "../../hooks";
import { parseSplitsDefinitions as hollowKnightParseSplitsDefinitions } from "../../lib/hollowknight-splits";
import type { Config } from "../../lib/lss";
import { SUB_SPLIT_RE } from "../../lib/lss";
import { parseSplitsDefinitions as silksongParseSplitsDefinitions } from "../../lib/silksong-splits";
import AddAutosplit from "./AddAutosplit";
import DeleteAutosplit from "./DeleteAutosplit";
import MoveAnchor from "./MoveAnchor";
import type { SplitOption } from "./SplitSelect";
import SplitSelect from "./SplitSelect";
import SubsplitIndicator from "./SubsplitIndicator";
import ToggleSubsplit from "./ToggleSubsplit";

const hkSplitDefinitions = hollowKnightParseSplitsDefinitions();
const ssSplitDefinitions = silksongParseSplitsDefinitions();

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
    label: split.description,
    subsplit,
    tooltip: split.tooltip,
    value: split.id,
  };
}

interface Props {
  disabled: boolean;
  index: number;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
  splitId: string;
}

export default function SingleAutosplitSelect({
  disabled,
  index,
  onChange,
  parsedConfig,
  splitId,
}: Props): ReactNode {
  const value = useSplitOption(splitId);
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
  return (
    <div>
      <div
        style={{
          alignItems: "center",
          display: "flex",
        }}
      >
        <MoveAnchor />
        {value?.subsplit ? <SubsplitIndicator /> : null}
        <SplitSelect
          controlStyleOverrides={{ margin: "8px 8px 8px 8px" }}
          disabled={disabled}
          onChange={splitSelectOnChange}
          value={value}
        />
        <DeleteAutosplit
          index={index}
          onChange={onChange}
          parsedConfig={parsedConfig}
        />
        <ToggleSubsplit
          index={index}
          onChange={onChange}
          parsedConfig={parsedConfig}
          subsplit={value?.subsplit}
        />
      </div>
      <AddAutosplit
        index={index}
        onChange={onChange}
        parsedConfig={parsedConfig}
      />
    </div>
  );
}
