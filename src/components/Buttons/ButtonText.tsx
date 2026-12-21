import type { PropsWithChildren, ReactNode } from "react";

export default function ButtonText({ children }: PropsWithChildren): ReactNode {
  return <span className="mx-2 my-0">{children}</span>;
}
