import type { ReactNode } from "react";

export default function CommitMessage(): ReactNode {
  const commit = import.meta.env.VITE_GIT_VERSION;
  const url = `https://github.com/slaurent22/hk-split-maker/commit/${commit}`;
  return (
    <div className="mt-auto text-sm">
      Built from commit{" "}
      <a href={url} rel="noopener noreferrer" target="_blank">
        {commit}
      </a>
      .
    </div>
  );
}
