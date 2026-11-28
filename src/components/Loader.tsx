import type { ReactNode } from "react";
import "./Loader.css";

export default function Loader(): ReactNode {
  return (
    <div className="loader-wrap">
      <span className="spinner" />
    </div>
  );
}
