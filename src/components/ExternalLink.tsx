import type { ComponentProps, PropsWithChildren, ReactNode } from "react";

type Props = PropsWithChildren<ComponentProps<"a">> & {
  sameTab?: boolean;
};

export default function ExternalLink({
  children,
  sameTab,
  ...props
}: Props): ReactNode {
  const target = sameTab ? undefined : "_blank";
  return (
    <a rel="noopener noreferrer" target={target} {...props}>
      {children}
    </a>
  );
}
