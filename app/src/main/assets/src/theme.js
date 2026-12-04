// ---------- Theme switching ----------
import { themeMenuItem, themeMenuLabel } from "./dom.js";
import { THEME_KEY, safeSetItem } from "./storage.js";
import { showToast } from "./toast.js";
import { vibrate } from "./audio.js";

export const THEMES = ["nebula", "cyber", "sunset", "ocean"];
const THEME_BAR_COLORS = {
  nebula: "#06070D",
  cyber: "#050A0E",
  sunset: "#12080D",
  ocean: "#040B14",
};
let themeIndex = Math.max(0, THEMES.indexOf(localStorage.getItem(THEME_KEY) || "nebula"));

function applyTheme(name) {
  if (name === "nebula") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", name);
  const barColor = THEME_BAR_COLORS[name] || "#06070D";
  if (window.AndroidBridge && typeof window.AndroidBridge.setSystemBarColor === "function") {
    try { window.AndroidBridge.setSystemBarColor(barColor); } catch (e) {}
  }
}
function themeLabel(name) { return name.charAt(0).toUpperCase() + name.slice(1); }
function applyThemeMenuLabel() { themeMenuLabel.textContent = "Theme: " + themeLabel(THEMES[themeIndex]); }

applyTheme(THEMES[themeIndex]);
applyThemeMenuLabel();

themeMenuItem.addEventListener("click", () => {
  themeIndex = (themeIndex + 1) % THEMES.length;
  const name = THEMES[themeIndex];
  applyTheme(name);
  safeSetItem(THEME_KEY, name);
  applyThemeMenuLabel();
  showToast(themeLabel(name) + " theme");
  vibrate(6);
});
