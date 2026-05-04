import { useApp } from "@/context/AppContext";
import { translate } from "@/i18n/translations";
import { useCallback } from "react";

export function useT() {
  const { language } = useApp();
  return useCallback(
    (key: string, fallback?: string) => translate(language, key, fallback),
    [language]
  );
}
