import type { ReactNode } from "react";
import { LuPlay } from "react-icons/lu";
import type { Config } from "../../lib/lss";
import Tooltip from "../Tooltip";
import { useSplitOption } from "./SingleAutosplitSelect";
import SplitSelect from "./SplitSelect";
import type { SplitOption } from "./SplitSelectOption";

interface Props {
  disabled: boolean;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

interface Option {
  label: string;
  tooltip: string;
  value: boolean;
}

const OPTIONS: Array<Option> = [
  {
    label: "Default / game start",
    tooltip: "Sets startTriggeringAutosplit to undefined",
    value: false,
  },
  {
    label: "Custom autosplit",
    tooltip: "Allows you to choose a custom startTriggeringAutosplit",
    value: true,
  },
];

export default function StartTriggeringAutosplit({
  disabled,
  onChange,
  parsedConfig,
}: Props): ReactNode {
  const selected = Boolean(parsedConfig.startTriggeringAutosplit);
  const splitSelectOption = useSplitOption(
    parsedConfig.startTriggeringAutosplit,
  );

  return (
    <fieldset
      className="border-primary-light my-2 rounded-lg border-l-4 bg-white/5 p-3 disabled:opacity-50"
      disabled={disabled}
    >
      <legend className="sr-only">Start timer on</legend>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span
          aria-hidden={true}
          className="text-primary-light flex items-center gap-2"
        >
          <LuPlay />
          Start timer on
        </span>
        <div className="flex flex-wrap gap-1 rounded-lg border border-white/20 p-1">
          {OPTIONS.map(
            ({ label, value, tooltip }: Option): ReactNode => (
              <Tooltip content={tooltip} key={label}>
                <label className="cursor-pointer">
                  <input
                    checked={selected === value}
                    className="peer sr-only"
                    name="start-triggering-autosplit"
                    onChange={(): void => {
                      if (value) {
                        onChange({
                          startTriggeringAutosplit: "StartPantheon",
                          ...parsedConfig,
                        });
                      } else {
                        const newConfig = { ...parsedConfig };
                        delete newConfig.startTriggeringAutosplit;
                        onChange(newConfig);
                      }
                    }}
                    type="radio"
                    value={String(value)}
                  />
                  <span className="block rounded-md px-3 py-1 transition-colors duration-200 peer-checked:bg-white/25 peer-focus-visible:outline-2 peer-focus-visible:outline-white hover:bg-white/10">
                    {label}
                  </span>
                </label>
              </Tooltip>
            ),
          )}
        </div>
        {selected ? (
          <SplitSelect
            disabled={disabled}
            id="starttriggingautosplit-select"
            onChange={(val: SplitOption | null): void => {
              console.log("onChange (StartTriggeringAutosplit): ", val);
              if (!(parsedConfig.splits && val)) {
                return;
              }

              const newConfig = { ...parsedConfig };
              delete newConfig.startTriggeringAutosplit;

              const change = {
                startTriggeringAutosplit: val.value,
                ...newConfig,
              };
              console.log(
                "onChange (StartTriggeringAutosplit): calling onChange",
                change,
              );
              onChange(change);
            }}
            value={splitSelectOption}
          />
        ) : null}
      </div>
    </fieldset>
  );
}
