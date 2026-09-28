(() => {
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT", "SELECT", "OPTION", "CODE", "PRE", "SVG", "MATH"]);
  let settings = { enabled: true, target: "THB" };
  let rateData = null;
  let processed = new WeakSet();
  let observer;
  let scanTimer;
  let pendingFullRerender = false;
  const pendingRoots = new Set();
  const pendingTextNodes = new Set();

  function eligible(node) {
    const parent = node.parentElement;
    if (!parent || !node.nodeValue?.trim()) return false;
    if (parent.closest(".siderate-badge, [contenteditable], [role='textbox']")) return false;
    for (let element = parent; element && element !== document.documentElement; element = element.parentElement) {
      if (SKIP.has(element.tagName)) return false;
    }
    return true;
  }

  function convert(price) {
    const rates = rateData?.rates;
    if (!rates || price.currency === settings.target || !rates[price.currency] || !rates[settings.target]) return null;
    const converted = SideRatePrice.convertAmount(price.value, price.currency, settings.target, rates);
    const maximumFractionDigits = converted < 1 ? 4 : converted < 100 ? 2 : 0;
    return new Intl.NumberFormat(undefined, { style: "currency", currency: settings.target, maximumFractionDigits }).format(converted);
  }

  function processText(node) {
    if (processed.has(node) || !eligible(node)) return;
    processed.add(node);
    const text = node.nodeValue;
    const prices = SideRatePrice.findPrices(text).map(price => ({ ...price, converted: convert(price) })).filter(price => price.converted);
    if (!prices.length) return;
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const price of prices) {
      if (price.index < cursor) continue;
      const original = document.createTextNode(text.slice(cursor, price.index + price.length));
      processed.add(original);
      fragment.append(original);
      const badge = document.createElement("span");
      badge.className = "siderate-badge";
      badge.textContent = `≈ ${price.converted}`;
      badge.title = `Reference rate${rateData.rateDate ? ` from ${rateData.rateDate}` : ""}${rateData.stale ? " (cached; refresh unavailable)" : ""}. Actual checkout price may differ.`;
      badge.setAttribute("aria-label", `Approximately ${price.converted}`);
      fragment.append(badge);
      cursor = price.index + price.length;
    }
    if (cursor < text.length) {
      const tail = document.createTextNode(text.slice(cursor));
      processed.add(tail);
      fragment.append(tail);
    }
    node.replaceWith(fragment);
  }

  function scan(root) {
    if (!settings.enabled || !rateData?.rates || !root) return;
    if (root.nodeType === Node.TEXT_NODE) return processText(root);
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE && (root.matches(".siderate-badge") || root.closest(".siderate-badge"))) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) processText(node);
  }

  function rerender() {
    observer?.disconnect();
    document.querySelectorAll(".siderate-badge").forEach(badge => badge.remove());
    processed = new WeakSet();
    scan(document.body);
    observe();
  }

  function observe() {
    if (!document.body) return;
    observer = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          const following = mutation.target.nextSibling;
          if (following?.nodeType === Node.ELEMENT_NODE && following.classList.contains("siderate-badge")) {
            pendingFullRerender = true;
          } else {
            pendingTextNodes.add(mutation.target);
          }
        } else {
          for (const node of mutation.addedNodes) pendingRoots.add(node);
        }
      }
      if (!pendingRoots.size && !pendingTextNodes.size && !pendingFullRerender) return;
      clearTimeout(scanTimer);
      scanTimer = setTimeout(() => {
        const rerenderAll = pendingFullRerender;
        const roots = [...pendingRoots];
        const textNodes = [...pendingTextNodes];
        pendingFullRerender = false;
        pendingRoots.clear();
        pendingTextNodes.clear();
        if (rerenderAll) return rerender();
        for (const node of textNodes) {
          processed.delete(node);
          processText(node);
        }
        roots.forEach(scan);
      }, 100);
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
  }

  async function init() {
    const saved = await chrome.storage.sync.get({ enabled: true, target: "THB" });
    settings = { enabled: saved.enabled, target: saved.target };
    if (!settings.enabled) return observe();
    rateData = await chrome.runtime.sendMessage({ type: "getRates" });
    scan(document.body);
    observe();
  }

  chrome.storage.onChanged.addListener(async (changes, area) => {
    if (area === "local" && changes.rateCache) {
      rateData = changes.rateCache.newValue;
      rerender();
      return;
    }
    if (area !== "sync" || (!changes.enabled && !changes.target)) return;
    const saved = await chrome.storage.sync.get({ enabled: true, target: "THB" });
    settings = { enabled: saved.enabled, target: saved.target };
    if (settings.enabled && !rateData?.rates) rateData = await chrome.runtime.sendMessage({ type: "getRates" });
    rerender();
  });

  init();
})();
