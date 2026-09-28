const RATE_URL = "https://api.frankfurter.dev/v2/rates?base=EUR";
const CACHE_AGE_MS = 60 * 60 * 1000;
let pendingRates = null;

async function getRates(force = false) {
  const { rateCache } = await chrome.storage.local.get("rateCache");
  if (!force && rateCache && Date.now() - rateCache.fetchedAt < CACHE_AGE_MS) return rateCache;
  if (pendingRates) return pendingRates;

  pendingRates = (async () => {
    try {
      const response = await fetch(RATE_URL);
      if (!response.ok) throw new Error(`Rate provider returned ${response.status}`);
      const rows = await response.json();
      if (!Array.isArray(rows)) throw new Error("Unexpected rate format");
      const rates = { EUR: 1 };
      let latestDate = "";
      for (const row of rows) {
        if (row.base === "EUR" && /^[A-Z]{3}$/.test(row.quote) && Number.isFinite(row.rate) && row.rate > 0) {
          rates[row.quote] = row.rate;
          if (row.date > latestDate) latestDate = row.date;
        }
      }
      if (Object.keys(rates).length < 10) throw new Error("Too few rates received");
      const next = { rates, rateDate: latestDate, fetchedAt: Date.now(), stale: false };
      await chrome.storage.local.set({ rateCache: next });
      return next;
    } catch (error) {
      if (rateCache?.rates) return { ...rateCache, stale: true, error: error.message };
      return { rates: null, error: error.message };
    } finally {
      pendingRates = null;
    }
  })();
  return pendingRates;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "getRates") return;
  (async () => {
    try {
      sendResponse(await getRates(Boolean(message.force)));
    } catch (error) {
      sendResponse({ rates: null, error: error instanceof Error ? error.message : "Unable to retrieve rates" });
    }
  })();
  return true;
});
