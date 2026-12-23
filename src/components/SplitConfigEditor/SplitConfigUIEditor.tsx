import type { ReactNode } from "react";
import type { ItemInterface } from "react-sortablejs";
import { ReactSortable } from "react-sortablejs";
import type { Game } from "../../lib/game-param";
import type { Config } from "../../lib/lss";
import { splitsFunctions } from "../../lib/splits";
import getSplitsWithCustomConfig from "../SplitMaker/utils/getSplitsWithCustomConfig";
import AddAutosplit from "./AddAutosplit";
import AddFirstAutosplit from "./AddFirstAutosplit";
import EndTriggeringAutosplit from "./EndTriggeringAutosplit";
import SingleAutosplitSelect from "./SingleAutosplitSelect";

type SplitIdItemInterface = ItemInterface & { splitId: string };

function getItemInterfaceArr(
  splitIds: Array<string>,
): Array<SplitIdItemInterface> {
  return splitIds.map((splitId, index) => ({
    id: index,
    splitId,
  }));
}

function hasSplits(parsedConfig: Partial<Config>): parsedConfig is Config {
  return parsedConfig.splitIds ? parsedConfig.splitIds.length > 0 : false;
}

function shouldPreventDrag(event: Event): boolean {
  const list = event.currentTarget as HTMLElement;
  const target = event.target as Element;
  const isTouch = (event as PointerEvent).pointerType === "touch";
  return (
    list.querySelector("[role=combobox]") !== null ||
    (isTouch && !target.closest(".drag-handle"))
  );
}

interface Props {
  config: Partial<Config>;
  disabled: boolean;
  game: Game;
  onChange: (value: Partial<Config>) => void;
}

export default function SplitConfigUIEditor({
  config,
  onChange,
  disabled,
  game,
}: Props): ReactNode {
  const sortableSetList = (items: Array<SplitIdItemInterface>): void => {
    const splitIds = items.map(({ splitId }) => splitId);
    // ReactSortable also calls setList on mount, which is not a user edit
    const unchanged =
      splitIds.length === config.splitIds?.length &&
      splitIds.every((id, i) => id === config.splitIds?.[i]);
    if (unchanged) {
      return;
    }
    // only invoke onChange if the order changed. Otherwise, merely opening the UI tab enables the Share button.
    onChange({ ...config, splitIds });
  };

  const { parseSplitsDefinitions } = splitsFunctions(game);
  const splitDefinitions = parseSplitsDefinitions();

  const splitIdsWithCustomConfig = getSplitsWithCustomConfig({
    config,
    game,
    splitDefinitions,
  });

  return (
    <>
      {hasSplits(config) ? (
        <>
          <AddAutosplit
            index={-1}
            label="Add split at the start"
            onChange={onChange}
            parsedConfig={config}
          />
          <ReactSortable
            dragClass="bg-frosted"
            filter={shouldPreventDrag}
            ghostClass="bg-frosted"
            list={getItemInterfaceArr(config.splitIds)}
            preventOnFilter={false}
            setList={sortableSetList}
          >
            {splitIdsWithCustomConfig.map((split, index) => (
              <SingleAutosplitSelect
                disabled={disabled}
                id={`single-autosplit-select-${index}`}
                index={index}
                // biome-ignore lint/suspicious/noArrayIndexKey: designing a robust unique-key system for this list is too complicated for now
                key={index}
                onChange={onChange}
                parsedConfig={config}
                split={split}
              />
            ))}
          </ReactSortable>
        </>
      ) : (
        <AddFirstAutosplit onChange={onChange} parsedConfig={config} />
      )}
      {game === "hollowknight" && (
        <EndTriggeringAutosplit
          disabled={disabled}
          onChange={onChange}
          parsedConfig={config}
        />
      )}
    </>
  );
}
