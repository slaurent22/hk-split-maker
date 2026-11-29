import type { ReactNode } from "react";
import { useCallback } from "react";
import type { Config } from "../../lib/lss";

interface Props {
  disabled: boolean;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export default function EndTriggeringAutosplit({
  disabled,
  onChange,
  parsedConfig,
}: Props): ReactNode {
  const message = parsedConfig.endTriggeringAutosplit
    ? "Time will end on last autosplit"
    : "Time will end on game-ending/credits";
  const inputOnChange = useCallback((): void => {
    onChange({
      ...parsedConfig,
      endTriggeringAutosplit: !parsedConfig.endTriggeringAutosplit,
    });
  }, [parsedConfig, onChange]);
  return (
    <>
      <div style={{ fontSize: "1.5em", margin: "5px" }}>
        <input
          checked={parsedConfig.endTriggeringAutosplit ?? false}
          disabled={disabled}
          id="end-triggering-autosplit"
          onChange={inputOnChange}
          type="checkbox"
        />
        <label htmlFor="end-triggering-autosplit">
          End-triggering autosplit
        </label>
      </div>
      <div>
        <span style={{ fontStyle: "italic" }}>{message}</span>
      </div>
    </>
  );
}
