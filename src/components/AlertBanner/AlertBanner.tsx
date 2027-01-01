import type { ReactNode } from "react";
import { LuX } from "react-icons/lu";
import { cn } from "../../lib/cn.ts";
import ExternalLink from "../ExternalLink.tsx";
import { useAlertBanner } from "./AlertBannerContext.tsx";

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
      <ExternalLink href="https://github.com/slaurent22/hk-split-maker">
        GitHub Project Site
      </ExternalLink>
      ! Need help? Join the&nbsp;
      <ExternalLink href="https://discord.gg/3JtHPsBjHD">
        Hollow Knight Speedrun Community Discord
      </ExternalLink>{" "}
      server.
      <button
        aria-label="Close banner"
        className="float-right flex h-lh items-center transition-colors hover:text-gray-500 motion-reduce:transition-none"
        onClick={onClickCloseAlertBanner}
        type="button"
      >
        <LuX aria-hidden="true" size="1em" />
      </button>
    </div>
  );
}
