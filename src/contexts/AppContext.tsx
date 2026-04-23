/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, type PropsWithChildren } from "react";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { detectLanguage } from "@/lib/i18n";
import { useLocalStorage } from "@/hooks/use-local-storage";

export type ThemeMode = "light" | "dark" | "system";

type AppContextValue = {
  language: string;
  theme: ThemeMode;
  fontSize: number;
  rtl: boolean;
  setLanguage: (lang: string) => void;
  setTheme: (theme: ThemeMode) => void;
  setFontSize: (size: number) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppContextProvider({ children }: PropsWithChildren) {
  const [language, setLanguage] = useLocalStorage<string>("religious-language", detectLanguage());
  const [theme, setTheme] = useLocalStorage<ThemeMode>("religious-theme", "system");
  const [fontSize, setFontSize] = useLocalStorage<number>("religious-font-size", 18);
  const textConfig = useQuery(api.content.getTextConfig);

  const rtl = textConfig?.rtlLanguage ?? false;

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = theme === "dark" || (theme === "system" && prefersDark);
    root.classList.toggle("dark", isDark);
  }, [theme]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
  }, [rtl]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.style.setProperty("--reader-font-size", `${fontSize}px`);
  }, [fontSize]);

  const value = useMemo(
    () => ({
      language,
      theme,
      fontSize,
      rtl,
      setLanguage,
      setTheme,
      setFontSize,
    }),
    [language, theme, fontSize, rtl, setLanguage, setTheme, setFontSize],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within AppContextProvider");
  }
  return ctx;
}
