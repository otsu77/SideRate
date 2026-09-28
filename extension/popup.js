const enabled = document.getElementById("enabled");
const themeToggle = document.getElementById("theme-toggle");
const target = document.getElementById("target");
const dollarCurrency = document.getElementById("dollar-currency");
const example = document.getElementById("example");
const status = document.getElementById("status");
const statusDot = document.getElementById("status-dot");
const refresh = document.getElementById("refresh");
const onboarding = document.getElementById("onboarding");
const dismissOnboarding = document.getElementById("dismiss-onboarding");
const siteSettingsPanel = document.getElementById("site-settings");
const siteDomain = document.getElementById("site-domain");
const siteEnabled = document.getElementById("site-enabled");
const siteDollarCurrency = document.getElementById("site-dollar-currency");
let rateData;
let savedSettings = { enabled: true, target: "THB", dollarCurrency: "USD" };
let optionsReady = false;
let activeOrigin = null;
let siteSettings = {};

function renderThemeToggle() {
  const dark = document.documentElement.dataset.theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.title = themeToggle.getAttribute("aria-label");
}

renderThemeToggle();
themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("siderate-theme", theme);
  renderThemeToggle();
});

const DOLLAR_CURRENCIES = new Set([
  "ARS", "AUD", "BBD", "BMD", "BND", "BSD", "BZD", "CAD", "CLP", "COP", "CUP", "CVE",
  "DOP", "FJD", "GYD", "HKD", "JMD", "KYD", "LRD", "MXN", "NAD", "NZD", "SGD", "SBD",
  "SRD", "TTD", "TWD", "USD", "XCD"
]);

const displayNames = typeof Intl.DisplayNames === "function"
  ? new Intl.DisplayNames([navigator.language], { type: "currency" })
  : null;

function currencyLabel(code) {
  try {
    return `${code} - ${displayNames?.of(code) || code}`;
  } catch {
    return code;
  }
}

function updateOptions(select, codes, preferred, fallback) {
  const fragment = document.createDocumentFragment();
  codes.sort((left, right) => currencyLabel(left).localeCompare(currencyLabel(right))).forEach(code => {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = currencyLabel(code);
    fragment.append(option);
  });
  select.replaceChildren(fragment);
  select.value = codes.includes(preferred) ? preferred : fallback;
}

function updateSiteDollarOptions(codes) {
  const selected = siteSettings[activeOrigin]?.dollarCurrency || "";
  const fragment = document.createDocumentFragment();
  const global = document.createElement("option");
  global.value = "";
  global.textContent = `Use global preference (${dollarCurrency.value})`;
  fragment.append(global);
  codes.sort((left, right) => currencyLabel(left).localeCompare(currencyLabel(right))).forEach(code => {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = currencyLabel(code);
    fragment.append(option);
  });
  siteDollarCurrency.replaceChildren(fragment);
  siteDollarCurrency.value = codes.includes(selected) ? selected : "";
}

function populateCurrencyOptions() {
  if (!rateData?.rates) return;
  const codes = Object.keys(rateData.rates).filter(code => /^[A-Z]{3}$/.test(code));
  const targetFallback = codes.includes("THB") ? "THB" : codes[0];
  const dollarCodes = codes.filter(code => DOLLAR_CURRENCIES.has(code));
  const dollarFallback = dollarCodes.includes("USD") ? "USD" : dollarCodes[0];
  const targetPreference = optionsReady ? target.value : savedSettings.target;
  const dollarPreference = optionsReady ? dollarCurrency.value : savedSettings.dollarCurrency;
  updateOptions(target, codes, targetPreference, targetFallback);
  updateOptions(dollarCurrency, dollarCodes, dollarPreference, dollarFallback);
  if (activeOrigin) updateSiteDollarOptions(dollarCodes);
  optionsReady = true;
}

async function loadSiteSettings() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab?.url);
    if (!/^https?:$/.test(url.protocol)) return;
    activeOrigin = url.origin;
    siteDomain.textContent = url.hostname;
    siteEnabled.checked = siteSettings[activeOrigin]?.enabled !== false;
    siteSettingsPanel.hidden = false;
    populateCurrencyOptions();
  } catch {
    siteSettingsPanel.hidden = true;
  }
}

async function saveSiteSettings() {
  if (!activeOrigin) return;
  const next = {
    enabled: siteEnabled.checked,
    dollarCurrency: siteDollarCurrency.value || undefined
  };
  if (!next.dollarCurrency) delete next.dollarCurrency;
  siteSettings = { ...siteSettings, [activeOrigin]: next };
  await chrome.storage.sync.set({ siteSettings });
}

async function completeOnboarding() {
  onboarding.hidden = true;
  await chrome.storage.sync.set({ onboardingComplete: true });
}

function render() {
  statusDot.className = "status-dot";
  if (!rateData?.rates) {
    status.textContent = rateData?.error ? "Rates unavailable" : "Checking rates…";
    if (rateData?.error) statusDot.classList.add("error");
    example.textContent = "≈ unavailable";
    return;
  }
  populateCurrencyOptions();
  statusDot.classList.add(rateData.stale ? "error" : "ready");
  const timestamp = SideRateStatus.formatRateTimestamp(rateData.fetchedAt);
  status.textContent = timestamp
    ? `${timestamp.date} ${timestamp.time}`
    : rateData.rateDate || "Rate timestamp unavailable";
  status.title = rateData.stale ? "Cached rates. Refresh unavailable." : "Rates refresh hourly.";
  const source = rateData.rates[dollarCurrency.value];
  const selected = rateData.rates[target.value];
  example.textContent = source && selected
    ? `≈ ${new Intl.NumberFormat(undefined, { style: "currency", currency: target.value, maximumFractionDigits: 2 }).format(20 / source * selected)}`
    : "≈ unavailable";
}

async function loadRates(force = false) {
  refresh.disabled = true;
  if (force) status.textContent = "Refreshing…";
  try { rateData = await chrome.runtime.sendMessage({ type: "getRates", force }); }
  catch (error) { rateData = { error: error.message }; }
  refresh.disabled = false;
  render();
}

enabled.addEventListener("change", () => chrome.storage.sync.set({ enabled: enabled.checked }));
target.addEventListener("change", () => { chrome.storage.sync.set({ target: target.value }); render(); });
dollarCurrency.addEventListener("change", () => { chrome.storage.sync.set({ dollarCurrency: dollarCurrency.value }); render(); });
refresh.addEventListener("click", () => loadRates(true));
dismissOnboarding.addEventListener("click", completeOnboarding);
siteEnabled.addEventListener("change", saveSiteSettings);
siteDollarCurrency.addEventListener("change", saveSiteSettings);

(async () => {
  const saved = await chrome.storage.sync.get({ enabled: true, target: "THB", dollarCurrency: "USD", onboardingComplete: false, siteSettings: {} });
  savedSettings = { enabled: saved.enabled, target: saved.target, dollarCurrency: saved.dollarCurrency };
  siteSettings = saved.siteSettings;
  enabled.checked = savedSettings.enabled;
  onboarding.hidden = saved.onboardingComplete;
  await loadRates();
  await loadSiteSettings();
})();
