import type { ReactNode } from "react";
import { useState } from "react";
import type { ItemInterface } from "react-sortablejs";
import { ReactSortable } from "react-sortablejs";
import type { Game } from "../../lib/game-param.ts";
import type { Config, Split } from "../../lib/lss.ts";
import Loader from "../Loader.tsx";
import AddAutosplit from "./AddAutosplit.tsx";
import AddFirstAutosplit from "./AddFirstAutosplit.tsx";
import EndTriggeringAutosplit from "./EndTriggeringAutosplit.tsx";
import SingleAutosplitSelect from "./SingleAutosplitSelect.tsx";
import StartTriggeringAutosplit from "./StartTriggeringAutosplit.tsx";

type SplitIdItemInterface = ItemInterface & { split: Split };

function getItemInterfaceArr(
  splits: Array<Split>,
): Array<SplitIdItemInterface> {
  return splits.map((split, index) => ({
    id: index,
    split,
  }));
}

function hasSplits(parsedConfig: Partial<Config>): parsedConfig is Config {
  return parsedConfig.splits ? parsedConfig.splits.length > 0 : false;
}

function splitsAreTheSame(a: Split, b: Split | undefined): boolean {
  if (!b) {
    return false;
  }
  return a.id === b.id && a.name === b.name && a.icon === b.icon;
}

function shouldPreventDrag(event: Event): boolean {
  const list = event.currentTarget as HTMLElement;
  const target = event.target as Element;
  const isTouch = (event as PointerEvent).pointerType === "touch";
  return (
    list.querySelector("[role=combobox]") !== null ||
    target.closest('input[type="text"]') !== null ||
    (isTouch && !target.closest(".drag-handle"))
  );
}

interface Props {
  config: Partial<Config>;
  disabled: boolean;
  game: Game;
  isLoading: boolean;
  onChange: (value: Partial<Config>) => void;
}

export default function SplitConfigUIEditor({
  config,
  disabled,
  game,
  isLoading,
  onChange,
}: Props): ReactNode {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const stopEditing = (index: number): void => {
    // Only close this row, so a late blur can't close a newly opened one
    setEditingIndex((current) => (current === index ? null : current));
  };

  const sortableSetList = (items: Array<SplitIdItemInterface>): void => {
    const splits = items.map(({ split }) => split);
    // ReactSortable also calls setList on mount, which is not a user edit
    const unchanged =
      splits.length === config.splits?.length &&
      splits.every((split, i) => splitsAreTheSame(split, config.splits?.[i]));
    if (unchanged) {
      return;
    }
    // only invoke onChange if the order changed. Otherwise, merely opening the UI tab enables the Share button.
    onChange({ ...config, splits });
  };

  return (
    <>
      {isLoading ? <Loader /> : null}
      {isLoading ? null : (
        <>
          {game === "hollowknight" && (
            <>
              <StartTriggeringAutosplit
                disabled={disabled}
                onChange={onChange}
                parsedConfig={config}
              />
              <EndTriggeringAutosplit
                disabled={disabled}
                onChange={onChange}
                parsedConfig={config}
              />
            </>
          )}
          {hasSplits(config) ? (
            <div>
              <AddAutosplit
                index={-1}
                label="Add split at the start"
                onAdd={setEditingIndex}
                onChange={onChange}
                parsedConfig={config}
              />
              <ReactSortable
                dragClass="bg-frosted"
                filter={shouldPreventDrag}
                ghostClass="bg-frosted"
                list={getItemInterfaceArr(config.splits)}
                preventOnFilter={false}
                setList={sortableSetList}
              >
                {config.splits.map((split, index) => (
                  <SingleAutosplitSelect
                    disabled={disabled}
                    id={`single-autosplit-select-${index}`}
                    index={index}
                    isEditing={editingIndex === index}
                    // biome-ignore lint/suspicious/noArrayIndexKey: designing a robust unique-key system for this list is too complicated for now
                    key={index}
                    onAdd={setEditingIndex}
                    onChange={onChange}
                    onStartEditing={setEditingIndex}
                    onStopEditing={stopEditing}
                    parsedConfig={config}
                    split={split}
                  />
                ))}
              </ReactSortable>
            </div>
          ) : (
            <AddFirstAutosplit
              onAdd={setEditingIndex}
              onChange={onChange}
              parsedConfig={config}
            />
          )}
        </>
      )}
    </>
  );
}
