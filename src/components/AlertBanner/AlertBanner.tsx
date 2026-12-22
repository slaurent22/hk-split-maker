import type { ReactNode } from "react";
import { LuX } from "react-icons/lu";
import { cn } from "../../lib/cn";
import { useAlertBanner } from "./AlertBannerContext";

export default function AlertBanner(): ReactNode {
  const { isVisible, setIsVisible } = useAlertBanner();

  const onClickCloseAlertBanner = (): void => {
    setIsVisible(false);
  };

  return (
    <div
      className={cn(
        "bg-primary-dark mb-4 px-8 py-2",
        isVisible ? "block" : "hidden",
      )}
    >
      Interested in contributing or suggesting ideas and splits? Check out
      the&nbsp;
      <a
        href="https://github.com/slaurent22/hk-split-maker"
        rel="noopener noreferrer"
        target="_blank"
      >
        GitHub Project Site!
      </a>{" "}
      Need help? Join the&nbsp;
      <a
        href="https://discord.gg/3JtHPsBjHD"
        rel="noopener noreferrer"
        target="_blank"
      >
        Hollow Knight Speedrun Community Discord server
      </a>{" "}
      and check out #tech-support
      <button
        aria-label="Close banner"
        className="float-right flex h-lh cursor-pointer items-center transition-colors hover:text-gray-500 motion-reduce:transition-none"
        onClick={onClickCloseAlertBanner}
        type="button"
      >
        <LuX aria-hidden="true" size="1em" />
      </button>
    </div>
  );
}
