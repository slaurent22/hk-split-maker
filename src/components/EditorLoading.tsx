import type { ReactNode } from "react";

interface Props {
  label?: string;
}

export default function EditorLoading({
  label = "Loading...",
}: Props): ReactNode {
  return (
    <output
      aria-live="polite"
      className="bg-frosted absolute z-10 flex size-full flex-col items-center justify-center gap-3 text-white"
    >
      <span
        aria-hidden="true"
        className="border-t-primary-light size-8 animate-spin rounded-full border-3 border-white/20"
      />
      <span className="text-sm tracking-wide">{label}</span>
    </output>
  );
}
