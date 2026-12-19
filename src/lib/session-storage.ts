export const SessionStorageKey = {
  AlertBannerDismissed: "AlertBannerDismissed",
  RedesignNoticeDismissed: "RedesignNoticeDismissed",
} as const;

export type SessionStorageKey =
  (typeof SessionStorageKey)[keyof typeof SessionStorageKey];

export const sessionStorageUtil = {
  clear(): void {
    try {
      sessionStorage.clear();
    } catch (error) {
      console.error("sessionStorage.clear failed:", error);
    }
  },
  getItem(key: SessionStorageKey): string | null {
    try {
      return sessionStorage.getItem(key);
    } catch (error) {
      console.error("sessionStorage.getItem failed:", error);
      return null;
    }
  },

  key(index: number): string | null {
    try {
      return sessionStorage.key(index);
    } catch (error) {
      console.error("sessionStorage.key failed:", error);
      return null;
    }
  },

  get length(): number {
    try {
      return sessionStorage.length;
    } catch (error) {
      console.error("sessionStorage.length failed:", error);
      return 0;
    }
  },

  removeItem(key: SessionStorageKey): void {
    try {
      sessionStorage.removeItem(key);
    } catch (error) {
      console.error("sessionStorage.removeItem failed:", error);
    }
  },

  setItem(key: SessionStorageKey, value: string): void {
    try {
      sessionStorage.setItem(key, value);
    } catch (error) {
      console.error("sessionStorage.setItem failed:", error);
    }
  },
};
