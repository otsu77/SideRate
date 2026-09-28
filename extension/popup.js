const enabled = document.getElementById("enabled");
const target = document.getElementById("target");
const example = document.getElementById("example");
const status = document.getElementById("status");
const statusDot = document.getElementById("status-dot");
const refresh = document.getElementById("refresh");
let rateData;

function render() {
  statusDot.className = "status-dot";
  if (!rateData?.rates) {
    status.textContent = rateData?.error ? "Rates unavailable" : "Checking rates…";
    if (rateData?.error) statusDot.classList.add("error");
    example.textContent = "≈ unavailable";
    return;
  }
  statusDot.classList.add(rateData.stale ? "error" : "ready");
  status.textContent = `${rateData.stale ? "Cached rates" : "Rates"} · ${rateData.rateDate || "latest"}`;
  const usd = rateData.rates.USD;
  const selected = rateData.rates[target.value];
  example.textContent = usd && selected
    ? `≈ ${new Intl.NumberFormat(undefined, { style: "currency", currency: target.value, maximumFractionDigits: 2 }).format(20 / usd * selected)}`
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
refresh.addEventListener("click", () => loadRates(true));

(async () => {
  const saved = await chrome.storage.sync.get({ enabled: true, target: "THB" });
  enabled.checked = saved.enabled;
  target.value = saved.target;
  await loadRates();
})();
