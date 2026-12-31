import type { FocusEvent, KeyboardEvent, ReactNode } from "react";
import { useState } from "react";
import { LuTag } from "react-icons/lu";
import type { Config } from "../../lib/lss";
import Tooltip from "../Tooltip";

interface Props {
  disabled: boolean;
  index: number;
  label: string;
  onChange: (newConfig: Partial<Config>) => void;
  parsedConfig: Partial<Config>;
}

export default function RenameSplit({
  disabled,
  index,
  label,
  onChange,
  parsedConfig,
}: Props): ReactNode {
  const [isRenaming, setIsRenaming] = useState(false);
  const split = parsedConfig.splits?.[index];
  if (!split) {
    return null;
  }
  const currentName = split.name ?? "";

  const commit = (input: string): void => {
    setIsRenaming(false);
    const newName = input.trim();
    if (!parsedConfig.splits || newName === currentName) {
      return;
    }
    const splits = [...parsedConfig.splits];
    // An empty field removes the override
    splits[index] = { ...split, name: newName || undefined };
    onChange({ ...parsedConfig, splits });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    // Keep keys like Space away from any drag-and-drop handlers on the row
    e.stopPropagation();
    if (e.nativeEvent.isComposing) {
      return;
    }
    if (e.key === "Escape") {
      e.currentTarget.value = currentName;
      e.currentTarget.blur();
    } else if (e.key === "Enter") {
      e.currentTarget.blur();
    }
  };

  const onBlur = (e: FocusEvent<HTMLInputElement>): void =>
    commit(e.currentTarget.value);

  if (isRenaming) {
    return (
      <input
        aria-label={`Custom name for ${label}`}
        // biome-ignore lint/a11y/noAutofocus: input only mounts after the user activates rename
        autoFocus={true}
        className="text-primary-light w-full min-w-0 cursor-text rounded border border-white/40 bg-transparent px-2 py-1 text-sm lg:w-64 lg:text-lg"
        defaultValue={currentName}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        placeholder="Custom name"
        type="text"
      />
    );
  }

  const action = currentName ? "Rename split" : "Add custom name";

  const onClick = (): void => setIsRenaming(true);

  return (
    <Tooltip content={action}>
      <button
        aria-label={`${action}: ${currentName || label}`}
        className="text-primary-light self-start rounded px-2 py-1 text-left text-sm transition-all duration-200 hover:bg-white/30 lg:self-auto lg:text-lg"
        disabled={disabled}
        onClick={onClick}
        type="button"
      >
        {currentName ? (
          <span className="max-lg:line-clamp-2">{currentName}</span>
        ) : (
          <LuTag className="opacity-60" />
        )}
      </button>
    </Tooltip>
  );
}
