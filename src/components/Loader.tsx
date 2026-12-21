import type { ReactNode } from "react";

export default function Loader(): ReactNode {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <span className="border-t-primary size-12 animate-spin rounded-full border-5 border-gray-200" />
    </div>
  );
}
