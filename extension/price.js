/* Shared by the content script and the local parser tests. */
(() => {
  const symbols = { "$": "USD", "€": "EUR", "£": "GBP", "¥": "JPY", "₹": "INR", "₩": "KRW", "฿": "THB", "₫": "VND", "₱": "PHP", "₺": "TRY", "₴": "UAH", "₽": "RUB", "₦": "NGN", "₪": "ILS" };
  // Uppercase three-letter codes are considered here; the rate table validates them before display.
  const codes = "[A-Z]{3}";
  const mark = "[$€£¥₹₩฿₫₱₺₴₽₦₪]";
  const amount = "(?:\\d{1,3}(?:[,.\\s]\\d{3})+|\\d+)(?:[.,]\\d{1,2})?";
  const pattern = new RegExp(`(?<![\\p{L}\\d])(?:(${codes}|${mark})\\s*(${amount})|(${amount})\\s*(${codes}|${mark}))(?![\\p{L}\\d])`, "gu");

  function parseAmount(raw) {
    const value = raw.replace(/\s/g, "");
    const comma = value.lastIndexOf(",");
    const dot = value.lastIndexOf(".");
    if (comma >= 0 && dot >= 0) {
      const decimal = comma > dot ? "," : ".";
      return Number(value.replace(new RegExp(`[^\\d${decimal}]`, "g"), "").replace(decimal, "."));
    }
    const separator = comma >= 0 ? "," : dot >= 0 ? "." : null;
    if (!separator) return Number(value);
    const parts = value.split(separator);
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) return Number(parts.join(""));
    return Number(value.replace(separator, "."));
  }

  function findPrices(text, { dollarCurrency = "USD" } = {}) {
    const results = [];
    pattern.lastIndex = 0;
    for (const match of text.matchAll(pattern)) {
      const token = (match[1] || match[4]).toUpperCase();
      const currency = token === "$" ? dollarCurrency : (symbols[token] || token);
      const value = parseAmount(match[2] || match[3]);
      if (Number.isFinite(value) && value > 0 && value < 1e12) {
        results.push({ index: match.index, length: match[0].length, currency, value });
      }
    }
    return results;
  }

  function convertAmount(value, source, target, rates) {
    if (!Number.isFinite(value) || !rates?.[source] || !rates?.[target]) return null;
    return value / rates[source] * rates[target];
  }

  const api = { findPrices, parseAmount, convertAmount };
  if (typeof globalThis !== "undefined") globalThis.SideRatePrice = api;
  if (typeof module !== "undefined") module.exports = api;
})();
