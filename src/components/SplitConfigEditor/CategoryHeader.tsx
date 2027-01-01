import type { ChangeEvent, KeyboardEvent, ReactNode } from "react";
import { useState } from "react";
import { cn } from "../../lib/cn.ts";
import type { Config } from "../../lib/lss.ts";

function blurOnEnter(e: KeyboardEvent<HTMLInputElement>): void {
  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
    e.currentTarget.blur();
  }
}

const VARIABLE_INPUT = cn(
  "max-w-full rounded-sm border-b border-transparent bg-transparent px-1",
  "focus:border-white focus:outline-none enabled:hover:border-white/40",
  "disabled:opacity-50",
);

// Holds a local draft while typing and commits on blur, so that a half-typed
// variable name can never collide with (and overwrite) another variable.
function DraftInput(props: {
  disabled: boolean;
  label: string;
  onCommit: (value: string) => void;
  value: string;
}): ReactNode {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? props.value;

  return (
    <input
      aria-label={props.label}
      className={VARIABLE_INPUT}
      disabled={props.disabled}
      onBlur={(): void => {
        if (draft !== null && draft !== props.value) {
          props.onCommit(draft);
        }
        setDraft(null);
      }}
      onChange={(e): void => setDraft(e.target.value)}
      onKeyDown={(e): void => {
        if (e.key === "Escape") {
          setDraft(null);
        } else {
          blurOnEnter(e);
        }
      }}
      size={Math.max(shown.length, 3)}
      spellCheck={false}
      value={shown}
    />
  );
}

function RemoveButton(props: {
  disabled: boolean;
  label: string;
  onClick: () => void;
}): ReactNode {
  return (
    <button
      aria-label={props.label}
      className="cursor-pointer rounded-sm px-1 opacity-50 hover:opacity-100 focus-visible:opacity-100 disabled:cursor-default"
      disabled={props.disabled}
      onClick={props.onClick}
      // keep focus in the input, so its blur can't commit before the click lands
      onMouseDown={(e): void => e.preventDefault()}
      type="button"
    >
      ×
    </button>
  );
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
  const [pending, setPending] = useState<{
    name: string;
    value: string;
  } | null>(null);

  const entries = Object.entries(parsedConfig.variables ?? {});
  const isTaken = (name: string): boolean =>
    entries.some(([key]) => key === name);
  const duplicate = pending !== null && isTaken(pending.name.trim());

  const setEntries = (next: Array<[string, string]>): void => {
    onChange({
      ...parsedConfig,
      variables: next.length > 0 ? Object.fromEntries(next) : undefined,
    });
  };

  const commitPending = (): void => {
    if (!pending) {
      return;
    }
    const name = pending.name.trim();
    if (!name || isTaken(name)) {
      return;
    }
    setEntries([...entries, [name, pending.value]]);
    setPending(null);
  };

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
      <div className="text-primary-light flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <ul aria-label="Variables" className="contents">
          {entries.map(([name, value], index) => (
            // index keys keep focus in place when a variable is renamed
            <li className="flex max-w-full items-center" key={index}>
              <DraftInput
                disabled={disabled}
                label="Variable name"
                onCommit={(draft): void => {
                  const renamed = draft.trim();
                  // an empty or already used name reverts to the old one
                  if (!renamed || isTaken(renamed)) {
                    return;
                  }
                  setEntries(
                    entries.map((entry, i) =>
                      i === index ? [renamed, entry[1]] : entry,
                    ),
                  );
                }}
                value={name}
              />
              <span aria-hidden="true">=</span>
              <DraftInput
                disabled={disabled}
                label={`Value of ${name}`}
                onCommit={(draft): void =>
                  setEntries(
                    entries.map((entry, i) =>
                      i === index ? [entry[0], draft] : entry,
                    ),
                  )
                }
                value={String(value)}
              />
              <RemoveButton
                disabled={disabled}
                label={`Remove ${name}`}
                onClick={(): void =>
                  setEntries(entries.filter((_, i) => i !== index))
                }
              />
            </li>
          ))}
        </ul>

        {pending ? (
          <div
            className="flex max-w-full items-center"
            onBlur={(e): void => {
              // only commit once focus leaves both fields
              if (!e.currentTarget.contains(e.relatedTarget)) {
                commitPending();
              }
            }}
          >
            <input
              aria-invalid={duplicate}
              aria-label="New variable name"
              autoFocus={true}
              className={VARIABLE_INPUT}
              disabled={disabled}
              onChange={(e): void =>
                setPending({ ...pending, name: e.target.value })
              }
              onKeyDown={blurOnEnter}
              placeholder="name"
              size={Math.max(pending.name.length, 5)}
              value={pending.name}
            />
            <span aria-hidden="true">=</span>
            <input
              aria-label="New variable value"
              className={VARIABLE_INPUT}
              disabled={disabled}
              onChange={(e): void =>
                setPending({ ...pending, value: e.target.value })
              }
              onKeyDown={blurOnEnter}
              placeholder="value"
              size={Math.max(pending.value.length, 5)}
              value={pending.value}
            />
            <RemoveButton
              disabled={disabled}
              label="Discard new variable"
              onClick={(): void => setPending(null)}
            />
            {duplicate ? <span role="alert">Name already used</span> : null}
          </div>
        ) : (
          <button
            className="cursor-pointer opacity-70 hover:opacity-100 disabled:cursor-default disabled:opacity-40"
            disabled={disabled}
            onClick={(): void => setPending({ name: "", value: "" })}
            type="button"
          >
            + Add variable
          </button>
        )}
      </div>
    </div>
  );
}
