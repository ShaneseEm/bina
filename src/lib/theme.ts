import { useSyncExternalStore } from "react";

/** Light (pink) or dark (chocolate) theme. Saved on this device only. */
export type Theme = "light" | "dark";
const KEY = "sera.theme";
const EVT = "sera:theme";

export const getTheme = (): Theme => (localStorage.getItem(KEY) === "dark" ? "dark" : "light");

export function applyTheme(t: Theme = getTheme()) {
  document.documentElement.classList.toggle("dark", t === "dark");
}

export function setTheme(t: Theme) {
  localStorage.setItem(KEY, t);
  applyTheme(t);
  window.dispatchEvent(new Event(EVT));
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
};
export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => "light" as Theme);
