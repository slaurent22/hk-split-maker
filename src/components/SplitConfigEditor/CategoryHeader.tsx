import type { ChangeEvent, KeyboardEvent, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";
import type { Config } from "../../lib/lss.ts";

function blurOnEnter(e: KeyboardEvent<HTMLInputElement>): void {
  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
    e.currentTarget.blur();
  }
}

interface Props {
  disabled: boolean;
  onChange: (config: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export default function CategoryHeader({
  disabled,
  parsedConfig,
  onChange,
}: Props): ReactNode {
  const variableValues = Object.values(parsedConfig.variables ?? {});
  let variableDisplay = "";
  if (variableValues.length > 0) {
    variableDisplay = `(${variableValues.join(", ")})`;
  }
  return (
    <div className="flex w-full flex-col gap-2">
      <h2>
        <input
          aria-label="Category name"
          className={cn(
            "w-full border-b-2 border-white/25 bg-transparent py-1",
            "desktop:text-4xl text-3xl font-bold",
            "focus:border-white focus:outline-none enabled:hover:border-white/60",
            "disabled:opacity-50",
          )}
          disabled={disabled}
          onChange={(
            e: ChangeEvent<HTMLInputElement, HTMLInputElement>,
          ): void =>
            onChange({ ...parsedConfig, categoryName: e.target.value })
          }
          onKeyDown={blurOnEnter}
          placeholder="Category name"
          value={parsedConfig.categoryName ?? ""}
        />
      </h2>
      <span className={disabled ? "opacity-50" : ""}>{variableDisplay}</span>
    </div>
  );
}
