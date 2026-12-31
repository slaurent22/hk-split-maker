import type { ReactNode } from "react";

function reload(): void {
  globalThis.location.reload();
}
export default function ErrorFallback(): ReactNode {
  return (
    <div
      className="flex min-h-screen items-center justify-center font-sans"
      role="alert"
    >
      <div className="flex flex-col items-center gap-5 p-6 text-center">
        <span
          aria-hidden="true"
          className="color-red-500 flex size-12 items-center justify-center rounded-full border-3 border-red-500 bg-red-800/20 text-2xl font-bold"
        >
          !
        </span>
        <p className="m-0 text-base font-medium">
          Something went wrong loading the app.
        </p>
        <button
          className="bg-primary hover:bg-primary-dark focus-visible:outline-primary rounded-lg border-0 px-5 py-2 text-base font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={reload}
          type="button"
        >
          Reload
        </button>
      </div>
    </div>
  );
}
