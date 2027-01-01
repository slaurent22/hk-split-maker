import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  SessionStorageKey,
  sessionStorageUtil,
} from "../../lib/session-storage.ts";

interface AlertBannerContextType {
  isVisible: boolean;
  setIsVisible: (value: boolean) => void;
}

const AlertBannerContext = createContext<AlertBannerContextType | undefined>(
  undefined,
);

export default function AlertBannerProvider({
  children,
}: {
  children: ReactNode;
}): ReactNode {
  const [isVisible, setIsVisible] = useState(
    () =>
      sessionStorageUtil.getItem(SessionStorageKey.AlertBannerDismissed) !==
      "true",
  );

  const setVisibility = useCallback((value: boolean): void => {
    setIsVisible(value);
    if (value) {
      sessionStorageUtil.removeItem(SessionStorageKey.AlertBannerDismissed);
    } else {
      sessionStorageUtil.setItem(
        SessionStorageKey.AlertBannerDismissed,
        "true",
      );
    }
  }, []);

  const contextValue = useMemo(
    () => ({
      isVisible,
      setIsVisible: setVisibility,
    }),
    [isVisible, setVisibility],
  );
  return (
    <AlertBannerContext.Provider value={contextValue}>
      {children}
    </AlertBannerContext.Provider>
  );
}

export function useAlertBanner(): AlertBannerContextType {
  const context = useContext(AlertBannerContext);

  if (!context) {
    throw new Error("useAlertBanner must be used within AlertBannerProvider");
  }

  return context;
}
