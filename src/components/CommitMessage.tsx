import type { ReactNode } from "react";
import ExternalLink from "./ExternalLink.tsx";

export default function CommitMessage(): ReactNode {
  const commit = import.meta.env.VITE_GIT_VERSION;
  const url = `https://github.com/slaurent22/hk-split-maker/commit/${commit}`;
  return (
    <div className="text-sm">
      Built from commit <ExternalLink href={url}>{commit}</ExternalLink>.
    </div>
  );
}
