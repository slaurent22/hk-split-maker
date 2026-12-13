import classNames from "classnames";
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
      className={classNames(
        "bg-primary disabled:opacity-30 transition text-white rounded-sm px-4 py-2 text-xl small-caps h-fit enabled:hover:bg-primary-dark focus-visible:bg-primary-dark",
        className,
        size === "small" && "px-2 py-1 text-md",
        type === "secondary" &&
          "bg-transparent border-2 border-primary text-primary-light",
        type === "ghost" &&
          "bg-transparent enabled:hover:bg-white/20 focus-visible:bg-white/20",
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
