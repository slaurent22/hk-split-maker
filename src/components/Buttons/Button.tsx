import { clsx } from "clsx";
import type { ReactNode, Ref } from "react";
import "./HKSMButton.css";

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
      className={clsx(
        "bg-primary small-caps enabled:hover:bg-primary-dark focus-visible:bg-primary-dark h-fit rounded-sm px-4 py-2 text-xl text-white transition disabled:opacity-30",
        className,
        size === "small" && "text-md px-2 py-1",
        type === "secondary" &&
          "border-primary text-primary-light border-2 bg-transparent",
        type === "ghost" &&
          "bg-transparent focus-visible:bg-white/20 enabled:hover:bg-white/20",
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
