import type { ReactNode, Ref } from "react";
import "./HKSMButton.css";
import { cn } from "../../lib/cn";

interface Props {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  id: string;
  onClick: () => void;
  ref?: Ref<HTMLButtonElement>;
  size?: "small" | "large";
  type?: "primary" | "secondary" | "ghost";
}
export default function Button({
  id,
  onClick,
  disabled,
  className,
  children,
  ref,
  size = "large",
  type = "primary",
}: Props): ReactNode {
  return (
    <button
      className={cn(
        "bg-primary small-caps enabled:hover:bg-primary-dark focus-visible:bg-primary-dark flex h-fit items-center justify-center gap-2 rounded-sm border border-transparent px-4 py-2 text-xl text-white transition disabled:opacity-30",
        size === "small" && "gap-1 px-2 py-1 text-base",
        type === "secondary" && "border border-white bg-transparent text-white",
        type === "ghost" &&
          "bg-transparent focus-visible:bg-white/20 enabled:hover:bg-white/20",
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
