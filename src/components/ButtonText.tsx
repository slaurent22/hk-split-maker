import type { PropsWithChildren, ReactNode } from "react";
import "./ButtonText.css";

export default function ButtonText({ children }: PropsWithChildren): ReactNode {
  return <span className="button-text">{children}</span>;
}
