// ---------- Number → words (no DOM) ----------
// 0-99 are irregular in Hindi, so this is a direct lookup rather than tens+ones concatenation.
const HINDI_0_99 = [
  "शून्य","एक","दो","तीन","चार","पांच","छह","सात","आठ","नौ",
  "दस","ग्यारह","बारह","तेरह","चौदह","पंद्रह","सोलह","सत्रह","अठारह","उन्नीस",
  "बीस","इक्कीस","बाईस","तेईस","चौबीस","पच्चीस","छब्बीस","सत्ताईस","अट्ठाईस","उनतीस",
  "तीस","इकतीस","बत्तीस","तैंतीस","चौंतीस","पैंतीस","छत्तीस","सैंतीस","अड़तीस","उनतालीस",
  "चालीस","इकतालीस","बयालीस","तैंतालीस","चौंतालीस","पैंतीस","छियालीस","सैंतीस","अड़तालीस","उनचास",
  "पचास","इक्यावन","बावन","तिरेपन","चौवन","पचपन","छप्पन","सत्तावन","अट्ठावन","उनसठ",
  "साठ","इकसठ","बासठ","तिरसठ","चौंसठ","पैंसठ","छियासठ","सड़सठ","अड़सठ","उनहत्तर",
  "सत्तर","इकहत्तर","बहत्तर","तिहत्तर","चौहत्तर","पचहत्तर","छिहत्तर","सतहत्तर","अठहत्तर","उनासी",
  "अस्सी","इक्यासी","बयासी","तिरासी","चौरासी","पचासी","छियासी","सत्तासी","अट्ठासी","नवासी",
  "नब्बे","इक्यानवे","बानवे","तिरानवे","चौरानवे","पंचानवे","छियानवे","सत्तानवे","अट्ठानवे","निन्यानवे",
];
// Fix typos in 45/47 if any — ensure exact Hindi 45 & 47:
HINDI_0_99[45] = "पैंतालीस";
HINDI_0_99[47] = "सैंतालीस";

const EN_ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const EN_TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigitWordsEn(n) {
  if (n < 20) return EN_ONES[n] || "";
  return EN_TENS[Math.floor(n / 10)] + (n % 10 ? " " + EN_ONES[n % 10] : "");
}
function threeDigitWordsEn(n) {
  const h = Math.floor(n / 100), r = n % 100;
  let s = "";
  if (h) s += (EN_ONES[h] || "") + " Hundred";
  if (r) s += (s ? " " : "") + twoDigitWordsEn(r);
  return s;
}
function integerToWordsEn(num) {
  if (!Number.isFinite(num) || num === 0) return "Zero";
  let n = Math.floor(Math.abs(num));
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  const rest = n;
  const parts = [];
  if (crore) parts.push((crore >= 100 ? integerToWordsEn(crore) : twoDigitWordsEn(crore)) + " Crore");
  if (lakh) parts.push(twoDigitWordsEn(lakh) + " Lakh");
  if (thousand) parts.push(twoDigitWordsEn(thousand) + " Thousand");
  if (rest) parts.push(threeDigitWordsEn(rest));
  return parts.join(" ") || "Zero";
}

function threeDigitWordsHindi(n) {
  const h = Math.floor(n / 100), r = n % 100;
  let s = "";
  if (h) s += (HINDI_0_99[h] || "") + " सौ";
  if (r) s += (s ? " " : "") + (HINDI_0_99[r] || "");
  return s;
}
// Indian numbering system: करोड़ / लाख / हज़ार (recursive for >= 100 Crore)
function integerToWordsHindi(num) {
  if (!Number.isFinite(num) || num === 0) return "शून्य";
  let n = Math.floor(Math.abs(num));
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  const rest = n;
  const parts = [];
  if (crore) parts.push((crore >= 100 ? integerToWordsHindi(crore) : HINDI_0_99[crore]) + " करोड़");
  if (lakh) parts.push(HINDI_0_99[lakh] + " लाख");
  if (thousand) parts.push(HINDI_0_99[thousand] + " हज़ार");
  if (rest) parts.push(threeDigitWordsHindi(rest));
  return parts.join(" ") || "शून्य";
}

/**
 * @param {string} numStr  raw number string, e.g. "-1234.56" or "1e+24"
 * @param {"hi"|"en"} lang
 */
export function numberToWordsFull(numStr, lang = "hi") {
  const hindi = lang === "hi";
  if (numStr === undefined || numStr === null || numStr === "Error") {
    return hindi ? "त्रुटि" : "Error";
  }
  const str = String(numStr).trim();
  const parsed = Number(str);
  if (!Number.isFinite(parsed)) return hindi ? "त्रुटि" : "Error";

  // Handle scientific notation explicitly so "1e+24" doesn't become "One"
  if (/[eE]/.test(str)) {
    const [mantissa, expStr] = str.toLowerCase().split("e");
    const expNum = parseInt(expStr, 10);
    const mantissaWords = numberToWordsFull(mantissa, lang);
    const expWords = numberToWordsFull(String(expNum), lang);
    return hindi
      ? `${mantissaWords} गुणा दस की घात ${expWords}`
      : `${mantissaWords} Times Ten to the Power ${expWords}`;
  }

  const neg = str.startsWith("-");
  const raw = neg ? str.slice(1) : str;
  const [intPartStr, decPartStr] = raw.split(".");
  const intVal = parseInt(intPartStr || "0", 10);
  let words = hindi ? integerToWordsHindi(intVal) : integerToWordsEn(intVal);
  if (decPartStr) {
    const decWords = hindi
      ? decPartStr.split("").map((d) => HINDI_0_99[parseInt(d, 10)] || "शून्य").join(" ")
      : decPartStr.split("").map((d) => EN_ONES[parseInt(d, 10)] || "Zero").join(" ");
    words += (hindi ? " दशमलव " : " Point ") + decWords;
  }
  return (neg ? (hindi ? "माइनस " : "Minus ") : "") + words;
}
