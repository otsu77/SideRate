import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const projectRoot = resolve(import.meta.dirname, "..");
const extensionRoot = join(projectRoot, "extension");
const popupUrl = pathToFileURL(join(extensionRoot, "popup.html")).href;
const edgePath = process.env.SIDERATE_EDGE_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const debugPort = 9231;
const profilePath = await mkdtemp(join(tmpdir(), "siderate-popup-check-"));
const previews = [
  { name: "light", width: 560, height: 520 },
  { name: "dark", width: 560, height: 520 }
];
let lightCanvas;

function delay(milliseconds) {
  return new Promise(resolveDelay => setTimeout(resolveDelay, milliseconds));
}

async function targets() {
  const response = await fetch(`http://127.0.0.1:${debugPort}/json`);
  return response.json();
}

async function waitForPageTarget() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const availableTargets = await targets();
      const page = availableTargets.find(target => target.type === "page");
      if (page) return page;
    } catch {
      // Edge has not exposed the debugging endpoint yet.
    }
    await delay(250);
  }
  throw new Error("Timed out waiting for the popup preview page target.");
}

async function removeProfile() {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    try {
      await rm(profilePath, { recursive: true, force: true });
      return;
    } catch (error) {
      if (attempt === 11) throw error;
      await delay(250);
    }
  }
}

async function send(socket, command, params = {}) {
  const id = globalThis.commandId = (globalThis.commandId || 0) + 1;
  const response = new Promise((resolveResponse, rejectResponse) => {
    const onMessage = event => {
      const message = JSON.parse(event.data);
      if (message.id !== id) return;
      socket.removeEventListener("message", onMessage);
      if (message.error) rejectResponse(new Error(message.error.message));
      else resolveResponse(message.result);
    };
    socket.addEventListener("message", onMessage);
  });
  socket.send(JSON.stringify({ id, method: command, params }));
  return response;
}

async function waitForPopupContent(socket) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const readiness = await send(socket, "Runtime.evaluate", {
      expression: "Boolean(document.querySelector('.app-header'))",
      returnByValue: true
    });
    if (readiness.result.value) return;
    await delay(100);
  }
  const location = await send(socket, "Runtime.evaluate", { expression: "location.href", returnByValue: true });
  throw new Error(`Timed out waiting for the SideRate popup document at ${location.result.value || "an unknown URL"}.`);
}

function inspectPopup() {
  const header = document.querySelector(".app-header").getBoundingClientRect();
  const brand = document.querySelector(".brand-lockup").getBoundingClientRect();
  const brandName = document.querySelector(".brand").getBoundingClientRect();
  const toggle = document.querySelector(".switch").getBoundingClientRect();
  const themeToggle = document.querySelector(".theme-toggle").getBoundingClientRect();
  const grid = getComputedStyle(document.querySelector(".field-grid")).gridTemplateColumns;
  const onboardingDisplay = getComputedStyle(document.querySelector(".onboarding")).display;
  const overlaps = brand.left < toggle.right && brand.right > toggle.left && brand.top < toggle.bottom && brand.bottom > toggle.top;
  const heading = document.querySelector(".section-heading p");
  const status = document.querySelector("#status");
  const footer = document.querySelector("footer");
  const refresh = document.querySelector("#refresh");
  const dot = document.querySelector(".status-dot");
  const refreshBounds = refresh.getBoundingClientRect();
  const statusBounds = status.getBoundingClientRect();
  const footerBounds = footer.getBoundingClientRect();
  const center = element => { const bounds = element.getBoundingClientRect(); return bounds.top + bounds.height / 2; };
  return {
    theme: document.documentElement.dataset.theme,
    canvas: getComputedStyle(document.body).backgroundColor,
    bodyWidth: document.body.getBoundingClientRect().width,
    grid,
    overlaps,
    themeBesideBrand: themeToggle.left > brandName.right && themeToggle.left - brandName.right <= 24 && themeToggle.right < toggle.left,
    themeHoverBackground: getComputedStyle(document.querySelector(".theme-toggle")).backgroundColor,
    headerHeight: header.height,
    onboardingDisplay,
    headingLines: Math.round(heading.getBoundingClientRect().height / parseFloat(getComputedStyle(heading).lineHeight)),
    footerAligned: Math.max(center(status), center(refresh), center(dot)) - Math.min(center(status), center(refresh), center(dot)) < 1,
    refreshAtRight: refreshBounds.left > statusBounds.right && Math.abs(refreshBounds.right - footerBounds.right) < 1,
    refreshBackground: getComputedStyle(refresh).backgroundColor,
    footerWidth: footer.getBoundingClientRect().width,
    statusWidth: status.getBoundingClientRect().width,
    scrollWidth: document.documentElement.scrollWidth,
    viewportWidth: innerWidth
  };
}

const edge = spawn(edgePath, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--window-size=560,620",
  "--force-device-scale-factor=1",
  `--remote-debugging-port=${debugPort}`,
  `--user-data-dir=${profilePath}`,
  "--no-first-run",
  "about:blank"
], { stdio: "ignore", windowsHide: true });

try {
  const page = await waitForPageTarget();
  console.log(`Checking ${popupUrl}`);
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener("open", resolveOpen, { once: true });
    socket.addEventListener("error", rejectOpen, { once: true });
  });
  try {
    await send(socket, "Page.enable");
    await send(socket, "Page.navigate", { url: popupUrl });
    await waitForPopupContent(socket);
    await send(socket, "Runtime.evaluate", {
      expression: "document.querySelector('#status').textContent = '2026-09-28 17:38:49 GMT+7'; document.querySelector('#status-dot').classList.add('ready'); document.querySelector('#site-settings').hidden = false; document.querySelector('#site-domain').textContent = 'www.bestbuy.com';"
    });
    for (const preview of previews) {
      if (preview.name === "dark") await send(socket, "Runtime.evaluate", { expression: "document.querySelector('#theme-toggle').click()" });
      await send(socket, "Emulation.setDeviceMetricsOverride", {
        width: preview.width,
        height: preview.height,
        deviceScaleFactor: 1,
        mobile: false
      });
      const hoverPoint = await send(socket, "Runtime.evaluate", {
        expression: "(() => { const box = document.querySelector('.theme-toggle').getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; })()",
        returnByValue: true
      });
      await send(socket, "Input.dispatchMouseEvent", { type: "mouseMoved", ...hoverPoint.result.value });
      await delay(250);
      const layout = await send(socket, "Runtime.evaluate", { expression: `(${inspectPopup})()`, returnByValue: true });
      const result = layout.result.value;
      if (result.overlaps) throw new Error(`${preview.name} popup header overlaps.`);
      if (!result.themeBesideBrand) throw new Error(`${preview.name} theme switch is not beside SideRate.`);
      if (result.themeHoverBackground !== "rgba(0, 0, 0, 0)") throw new Error(`${preview.name} theme switch has a rectangular hover background.`);
      if (result.onboardingDisplay !== "none") throw new Error(`${preview.name} popup does not hide dismissed onboarding.`);
      if (result.bodyWidth !== 560) throw new Error(`${preview.name} popup does not use the 560px desktop width.`);
      if (result.scrollWidth > result.viewportWidth) throw new Error(`${preview.name} popup overflows horizontally.`);
      if (!result.grid.includes(" ")) throw new Error(`${preview.name} popup fields did not stay on one row.`);
      if (result.headingLines !== 1) throw new Error(`${preview.name} popup helper copy wraps.`);
      if (!result.footerAligned) throw new Error(`${preview.name} popup rate status is not aligned with refresh.`);
      if (!result.refreshAtRight) throw new Error(`${preview.name} popup refresh button is not on the right.`);
      if (result.refreshBackground === "rgba(0, 0, 0, 0)") throw new Error(`${preview.name} popup refresh button has no fill.`);
      if (result.theme !== preview.name) throw new Error(`${preview.name} popup theme did not switch.`);
      if (preview.name === "light") lightCanvas = result.canvas;
      if (preview.name === "dark" && result.canvas === lightCanvas) throw new Error("Dark popup kept its light canvas.");
      const screenshot = await send(socket, "Page.captureScreenshot", { format: "png" });
      const outputPath = join(tmpdir(), `siderate-popup-${preview.name}.png`);
      await writeFile(outputPath, screenshot.data, "base64");
      console.log(`${preview.name}: ${JSON.stringify(result)} ${outputPath}`);
    }
    await send(socket, "Page.reload");
    await waitForPopupContent(socket);
    const persisted = await send(socket, "Runtime.evaluate", {
      expression: "document.documentElement.dataset.theme === 'dark' && document.querySelector('#theme-toggle').getAttribute('aria-pressed') === 'true'",
      returnByValue: true
    });
    if (!persisted.result.value) throw new Error("Dark theme was not restored after reopening the popup.");
  } finally {
    socket.close();
  }
} finally {
  edge.kill();
  if (edge.exitCode === null) await new Promise(resolveExit => edge.once("exit", resolveExit));
  await removeProfile();
}
