import type { ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";

interface Props {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  id: string;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
}

export default function HKSMButton({
  id,
  onClick,
  disabled,
  className,
  children,
  ref,
}: Props): ReactNode {
  return (
    <button
      className={cn(
        "small-caps m-2 flex min-h-9.5 items-center rounded-sm border border-white text-xl font-bold text-white transition-colors focus-visible:bg-white/20 enabled:hover:bg-white/20 disabled:cursor-default disabled:border-gray-500 disabled:text-gray-500 motion-reduce:transition-none",
        className,
      )}
      disabled={disabled}
      id={id}
      onClick={onClick}
      ref={ref}
      type="button"
    >
      {children}
    </button>
  );
}
