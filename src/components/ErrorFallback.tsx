import type { ReactNode } from "react";
import "./ErrorFallback.css";

function reload(): void {
  globalThis.location.reload();
}
export default function ErrorFallback(): ReactNode {
  return (
    <div className="error-wrap" role="alert">
      <div className="error-content">
        <span aria-hidden="true" className="error-icon">
          !
        </span>
        <p className="error-message">Something went wrong loading the app.</p>
        <button className="error-button" onClick={reload} type="button">
          Reload
        </button>
      </div>
    </div>
  );
}
