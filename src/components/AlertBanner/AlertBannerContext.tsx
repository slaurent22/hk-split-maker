import type { ReactNode } from "react";
import { createContext, useContext, useState } from "react";

interface AlertBannerContextType {
  isVisible: boolean;
  setIsVisible: (value: boolean) => void;
}

const AlertBannerContext = createContext<AlertBannerContextType | undefined>(
  undefined,
);

export const ALERT_BANNER_KEY = "hksm-alert-banner";

export default function AlertBannerProvider({
  children,
}: {
  children: ReactNode;
}): ReactNode {
  const [isVisible, setIsVisible] = useState(
    () => sessionStorage.getItem(ALERT_BANNER_KEY) !== "true",
  );

  const setVisibility = (value: boolean): void => {
    setIsVisible(value);
    if (value) {
      sessionStorage.removeItem(ALERT_BANNER_KEY);
    } else {
      sessionStorage.setItem(ALERT_BANNER_KEY, "true");
    }
  };

  return (
    <AlertBannerContext.Provider
      value={{ isVisible, setIsVisible: setVisibility }}
    >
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
