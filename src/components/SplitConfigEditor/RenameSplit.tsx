import type { FocusEvent, KeyboardEvent, ReactNode } from "react";
import { useState } from "react";
import { LuTag } from "react-icons/lu";
import type { Config } from "../../lib/lss.ts";
import Tooltip from "../Tooltip.tsx";

// In a custom name, %s stands for the split's default name
const PLACEHOLDER = "%s";

function renderName(name: string, label: string): Array<ReactNode> {
  let offset = 0;
  return name.split(PLACEHOLDER).flatMap((text) => {
    const key = offset;
    offset += text.length + PLACEHOLDER.length;
    if (key === 0) {
      return [text];
    }
    return [
      <span
        className="mx-0.5 inline-block rounded-full bg-white/10 px-2"
        key={key}
      >
        {label}
      </span>,
      text,
    ];
  });
}

// LiveSplit reads "{Section} Name" as a subsplit section header and split name
const SECTION_RE = /^\{(?<section>[^}]*)\}\s*(?<rest>.*)$/u;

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
  const tooltip = currentName ? `${action}: ${currentName}` : action;
  const spokenName = currentName.replaceAll(PLACEHOLDER, label);
  // Only the split that closes a section (not an indented one) can name it
  const sectionMatch = split.id?.startsWith("-")
    ? null
    : SECTION_RE.exec(currentName);
  const section = sectionMatch?.groups?.section;
  const splitName = sectionMatch?.groups?.rest ?? currentName;

  return (
    <Tooltip content={tooltip}>
      <button
        aria-label={`${action}: ${spokenName || label}`}
        className="text-primary-light self-start rounded px-2 py-1 text-left text-sm transition-all duration-200 hover:bg-white/30 lg:self-auto lg:text-lg"
        disabled={disabled}
        onClick={onClick}
        type="button"
      >
        {currentName ? (
          <span className="max-lg:line-clamp-2">
            {section !== undefined && (
              <>
                <span className="font-bold text-white">{"{"}</span>
                {renderName(section, label)}
                <span className="font-bold text-white">{"}"}</span>{" "}
              </>
            )}
            {renderName(splitName, label)}
          </span>
        ) : (
          <LuTag className="opacity-60" />
        )}
      </button>
    </Tooltip>
  );
}
