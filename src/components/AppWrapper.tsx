import type { PropsWithChildren, ReactNode } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { startupNavigator } from "../lib/game-param";

export default function AppWrapper({ children }: PropsWithChildren): ReactNode {
  const [searchParams] = useSearchParams();
  const { hash, pathname } = useLocation();

  const { newHash, newParams, shouldNavigate } = startupNavigator(
    searchParams,
    hash,
  );
  const qs = newParams.toString();
  const search = qs ? `?${qs}` : "";

  if (shouldNavigate) {
    return <Navigate replace={true} to={{ hash: newHash, pathname, search }} />;
  }

  return <>{children}</>;
}
