import type { ReactNode } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { startupNavigator } from "../lib/game-param";

interface Props {
  children: ReactNode;
}

export default function AppWrapper({ children }: Props): ReactNode {
  const [searchParams] = useSearchParams();
  const { hash, pathname } = useLocation();

  const { newParams, shouldNavigate } = startupNavigator(searchParams, hash);
  const search = `?${newParams.toString()}`;

  if (shouldNavigate) {
    return <Navigate replace={true} to={{ hash, pathname, search }} />;
  }

  return <>{children}</>;
}
