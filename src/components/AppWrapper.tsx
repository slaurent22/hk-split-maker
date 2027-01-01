import type { PropsWithChildren, ReactNode } from "react";
import { useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { startupNavigator } from "../lib/game-param.ts";
import { TooltipHost } from "./Tooltip.tsx";

export default function AppWrapper({ children }: PropsWithChildren): ReactNode {
  const [searchParams] = useSearchParams();
  const { hash, pathname } = useLocation();
  const [startupDone, setStartupDone] = useState(false);

  if (!startupDone) {
    const { newParams, newHash, shouldNavigate } = startupNavigator(
      searchParams,
      hash,
    );
    if (shouldNavigate) {
      const qs = newParams.toString();
      const search = qs ? `?${qs}` : "";
      return (
        <Navigate replace={true} to={{ hash: newHash, pathname, search }} />
      );
    }
    setStartupDone(true); // URL is clean; never check again
  }

  return (
    <>
      <TooltipHost />
      {children}
    </>
  );
}
