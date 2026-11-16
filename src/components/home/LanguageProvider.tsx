import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ChevronDown, Globe } from "lucide-react";
import { getLanguageData, type LanguageRow } from "./language.functions";
import { cn } from "@/lib/utils";
import { searchTranslations } from "./search-translations";

export const languageQueryOptions = queryOptions({
  queryKey: ["language-data"],
  queryFn: () => getLanguageData(),
  staleTime: 5 * 60 * 1000,
});

interface LanguageContextValue {
  languages: LanguageRow[];
  lang: string;
  setLang: (code: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(languageQueryOptions);
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("kv-lang");
    if (saved) setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const map = useMemo(() => {
    const m = new Map<string, string>();
    for (const row of data.translations) m.set(`${row.language_code}:${row.key}`, row.value);
    return m;
  }, [data.translations]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      languages: data.languages,
      lang,
      setLang: (code: string) => {
        setLangState(code);
        window.localStorage.setItem("kv-lang", code);
      },
      t: (key: string) => map.get(`${lang}:${key}`) ?? searchTranslations[lang]?.[key] ?? map.get(`en:${key}`) ?? searchTranslations["en"]?.[key] ?? key,
    }),
    [data.languages, lang, map],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

const fallback: LanguageContextValue = {
  languages: [],
  lang: "en",
  setLang: () => {},
  t: (key: string) => key,
};

export function useLanguage() {
  // Tolerate a missing provider (e.g. during hot reload) instead of crashing the page.
  return useContext(LanguageContext) ?? fallback;
}

export function LanguagePicker({ light, className, compact }: { light?: boolean; className?: string; compact?: boolean }) {
  const { languages, lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = languages.find((l) => l.code === lang);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Choose language"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center gap-1.5 rounded-full border text-xs font-medium transition-colors",
          compact ? "px-2.5 py-2" : "px-3 py-1.5",
          light
            ? "border-forest-foreground/30 text-forest-foreground hover:bg-forest-foreground/10"
            : "border-border text-muted-foreground hover:bg-muted",
        )}
      >
        <Globe className="h-3.5 w-3.5" />
        {!compact && (current?.name_native ?? "English")}
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Languages"
          className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-2xl border border-border bg-card p-1.5 text-card-foreground shadow-lift"
        >
          {languages.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                role="option"
                aria-selected={l.code === lang}
                onClick={() => {
                  setLang(l.code);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors hover:bg-muted",
                  l.code === lang && "bg-secondary font-semibold text-primary",
                )}
              >
                <span>{l.name_native}</span>
                <span className="text-xs text-muted-foreground">{l.name_english}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
