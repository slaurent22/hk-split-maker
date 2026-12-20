import type { ReactNode } from "react";
import "./EditorLoading.css";

interface Props {
  label?: string;
}

export default function EditorLoading({
  label = "Loading...",
}: Props): ReactNode {
  return (
    <output
      aria-live="polite"
      className="editor-loading-overlay bg-frosted text-white"
    >
      <span
        aria-hidden="true"
        className="editor-loading-spinner border-t-primary-light"
      />
      <span className="editor-loading-label">{label}</span>
    </output>
  );
}
