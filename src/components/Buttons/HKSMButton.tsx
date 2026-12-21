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
        "small-caps m-2 flex h-9.5 cursor-pointer items-center rounded-[3px] border border-solid border-[white] text-[20px] font-bold text-[white] [transition:background-color_0.15s] hover:bg-white/20 focus-visible:bg-white/20 disabled:cursor-default disabled:border-[grey] disabled:text-[grey] motion-reduce:transition-none",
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
