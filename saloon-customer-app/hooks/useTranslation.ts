import { useApp } from "@/context/AppContext";
import { Language, translations } from "@/i18n/translations";

export function useTranslation() {
  const { user } = useApp();
  const lang = (user?.language as Language) || "en";
  const dict = translations[lang] ?? translations.en;

  function t(key: keyof typeof dict, vars?: Record<string, string | number>): string {
    let str = dict[key] as string;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        str = str.replace(`{${k}}`, String(v));
      });
    }
    return str;
  }

  return { t, lang };
}
