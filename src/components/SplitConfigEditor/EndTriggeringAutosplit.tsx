import type { ReactNode } from "react";
import { LuFlag } from "react-icons/lu";
import type { Config } from "../../lib/lss";
import Tooltip from "../Tooltip";
import { useSplitOption } from "./SingleAutosplitSelect";

interface Props {
  disabled: boolean;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

interface Option {
  label: string;
  value: boolean;
}

const OPTIONS: Array<Option> = [
  { label: "Default / game end", value: false },
  { label: "Last autosplit", value: true },
];

export default function EndTriggeringAutosplit({
  disabled,
  onChange,
  parsedConfig,
}: Props): ReactNode {
  const selected = parsedConfig.endTriggeringAutosplit ?? false;

  const lastAutosplit = parsedConfig.splits?.at(-1);
  const lastAutosplitSelectOption = useSplitOption(lastAutosplit?.id);

  return (
    <fieldset
      className="border-primary-light my-2 rounded-lg border-l-4 bg-white/5 p-3 disabled:opacity-50"
      disabled={disabled}
    >
      <legend className="sr-only">End timer on</legend>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span
          aria-hidden={true}
          className="text-primary-light flex items-center gap-2"
        >
          <LuFlag />
          End timer on
        </span>
        <div className="flex flex-wrap gap-1 rounded-lg border border-white/20 p-1">
          {OPTIONS.map(({ label, value }: Option): ReactNode => {
            let displayLabel = label;
            if (value && lastAutosplitSelectOption) {
              displayLabel = `${label} (${lastAutosplitSelectOption.name})`;
            }
            return (
              <Tooltip
                content={`sets endTriggeringAutosplit to ${value}`}
                key={label}
              >
                <label className="cursor-pointer">
                  <input
                    checked={selected === value}
                    className="peer sr-only"
                    name="end-triggering-autosplit"
                    onChange={(): void =>
                      onChange({
                        ...parsedConfig,
                        endTriggeringAutosplit: value,
                      })
                    }
                    type="radio"
                    value={String(value)}
                  />
                  <span className="block rounded-md px-3 py-1 transition-colors duration-200 peer-checked:bg-white/25 peer-focus-visible:outline-2 peer-focus-visible:outline-white hover:bg-white/10">
                    {displayLabel}
                  </span>
                </label>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </fieldset>
  );
}
