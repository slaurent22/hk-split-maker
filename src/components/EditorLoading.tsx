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
        className="border-t-primary-light size-8 animate-spin rounded-[50%] border-[3px] border-solid border-[#ffffff33]"
      />
      <span className="text-[0.9rem] tracking-[0.02em]">{label}</span>
    </output>
  );
}
