import type { ChangeEvent, FocusEvent, KeyboardEvent, ReactNode } from "react";
import { useRef, useState } from "react";
import { LuPencil } from "react-icons/lu";
import type { Config } from "../../lib/lss.ts";
import { DEFAULT_OFFSET } from "../../lib/lss.ts";
import Tooltip from "../Tooltip.tsx";

interface Props {
  disabled: boolean;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export default function OffsetPill({
  disabled,
  onChange,
  parsedConfig,
}: Props): ReactNode {
  const offset = parsedConfig.offset ?? DEFAULT_OFFSET;
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<string | null>(null);

  const startEditing = (): void => {
    inputRef.current?.focus();
    inputRef.current?.select();
  };
  const onInputChange = (event: ChangeEvent<HTMLInputElement>): void =>
    setDraft(event.target.value);

  const save = (event: FocusEvent<HTMLInputElement>): void => {
    if (draft !== null && draft !== offset && event.target.validity.valid) {
      const newConfig = { ...parsedConfig };
      delete newConfig.offset;
      const defaultOffset = draft === DEFAULT_OFFSET || draft === "";
      onChange({
        // keep offset first so it shows up at the top of the JSON
        offset: defaultOffset ? undefined : draft,
        ...newConfig,
      });
    }
    setDraft(null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Escape") {
      setDraft(null);
    }
    if (event.key === "Enter" && event.currentTarget.reportValidity()) {
      event.currentTarget.blur();
    }
  };

  return (
    <div className="bg-primary-light/20 desktop:ml-auto flex w-fit items-center gap-2 rounded-full py-1 pr-2 pl-4">
      <label className="flex items-baseline gap-2">
        <span className="text-primary-light text-xs font-bold">Offset:</span>
        <input
          className="field-sizing-content max-w-40 min-w-16 bg-transparent text-sm"
          disabled={disabled}
          onBlur={save}
          onChange={onInputChange}
          onKeyDown={onKeyDown}
          pattern="\d{2}:\d{2}:\d{2}(\.\d{1,7})?"
          ref={inputRef}
          title="Use the format xx:xx:xx or xx:xx:xx.x (up to 7 decimal places)"
          value={draft ?? offset}
        />
      </label>
      <Tooltip content="Edit offset">
        <button
          aria-label="Edit offset"
          className="rounded-full p-2 transition-all duration-200 hover:bg-white/30"
          disabled={disabled}
          onClick={startEditing}
          type="button"
        >
          <LuPencil aria-hidden="true" size={14} />
        </button>
      </Tooltip>
    </div>
  );
}
