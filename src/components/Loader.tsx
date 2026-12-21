import type { ReactNode } from "react";

export default function Loader(): ReactNode {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <span className="size-12 animate-spin rounded-[50%] border-[5px] border-solid border-[#ddd] border-t-[#3b82f6]" />
    </div>
  );
}
