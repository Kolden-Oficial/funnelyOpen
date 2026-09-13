import { useEffect, useMemo, useState } from "react";

export type ThemeChoice = "system" | "light" | "dark";
type EffectiveTheme = "light" | "dark";

const KEY = "funnely.theme";

function systemPrefersLight(): boolean {
  return window.matchMedia("(prefers-color-scheme: light)").matches;
}

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(
    () => (localStorage.getItem(KEY) as ThemeChoice | null) ?? "system",
  );
  const [systemIsLight, setSystemIsLight] = useState(systemPrefersLight);

  const effective: EffectiveTheme = useMemo(() => {
    if (choice === "system") return systemIsLight ? "light" : "dark";
    return choice;
  }, [choice, systemIsLight]);

  // Escuta mudança do tema do SO — só importa quando choice === "system",
  // mas manter sempre inscrito é mais simples e não custa nada.
  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = (e: MediaQueryListEvent) => setSystemIsLight(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  // Sincroniza com o DOM e o localStorage — sistemas externos, não estado React.
  useEffect(() => {
    document.documentElement.dataset.theme = effective;
    document.documentElement.style.colorScheme = effective;
    localStorage.setItem(KEY, choice);
  }, [choice, effective]);

  return { choice, effective, setChoice };
}
