import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// The state and district a visitor picks stay selected as they move between these pages.
const PAGES = ["/hospitals", "/doctors", "/find"];
let memory = { state: "", district: "" };
const read = () => { try { return JSON.parse(sessionStorage.getItem("place") || "") as typeof memory; } catch { return memory; } };
const write = (state: string, district: string) => {
  memory = { state, district };
  try { sessionStorage.setItem("place", JSON.stringify(memory)); } catch { /* private mode */ }
};

export function usePlaceMemory() {
  const { pathname, search } = useLocation();
  const nav = useNavigate();
  const prev = useRef<string | null>(null);
  useEffect(() => {
    const samePage = prev.current === pathname;
    prev.current = pathname;
    if (!PAGES.includes(pathname)) return;
    const sp = new URLSearchParams(search);
    const state = sp.get("state");
    if (state) return write(state, sp.get("district") || "");
    if (samePage) return write("", "");
    const saved = read();
    if (!saved?.state) return;
    sp.set("state", saved.state);
    if (saved.district) sp.set("district", saved.district);
    nav(`${pathname}?${sp}`, { replace: true });
  }, [pathname, search, nav]);
}
