// ---------- Pure number formatting (no DOM) ----------

export function formatIndianInt(intPart) {
  if (intPart.length <= 3) return intPart;
  const last3 = intPart.slice(-3);
  const rest = intPart.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return rest + "," + last3;
}

/**
 * @param {string} numStr  raw number string, e.g. "1234.5", "1e+24", or "Error"
 * @param {"intl"|"indian"} format
 */
export function formatNumber(numStr, format = "intl") {
  if (numStr === "Error" || numStr === null || numStr === undefined) return String(numStr ?? "");
  const str = String(numStr);
  // Do not inject commas into scientific notation strings (e.g. "1e+24", "1e-9")
  if (/[eE]/.test(str)) return str;
  const neg = str.startsWith("-");
  const s = neg ? str.slice(1) : str;
  let [intPart, decPart] = s.split(".");
  intPart = format === "indian"
    ? formatIndianInt(intPart)
    : intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const out = intPart + (decPart !== undefined ? "." + decPart : "");
  return (neg ? "-" : "") + out;
}
