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
  { name: "desktop", width: 560, height: 520 }
];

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
  const toggle = document.querySelector(".switch").getBoundingClientRect();
  const grid = getComputedStyle(document.querySelector(".field-grid")).gridTemplateColumns;
  const onboardingDisplay = getComputedStyle(document.querySelector(".onboarding")).display;
  const overlaps = brand.left < toggle.right && brand.right > toggle.left && brand.top < toggle.bottom && brand.bottom > toggle.top;
  return { bodyWidth: document.body.getBoundingClientRect().width, grid, overlaps, headerHeight: header.height, onboardingDisplay, scrollWidth: document.documentElement.scrollWidth, viewportWidth: innerWidth };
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
    for (const preview of previews) {
      await send(socket, "Emulation.setDeviceMetricsOverride", {
        width: preview.width,
        height: preview.height,
        deviceScaleFactor: 1,
        mobile: false
      });
      await delay(250);
      const layout = await send(socket, "Runtime.evaluate", { expression: `(${inspectPopup})()`, returnByValue: true });
      const result = layout.result.value;
      if (result.overlaps) throw new Error(`${preview.name} popup header overlaps.`);
      if (result.onboardingDisplay !== "none") throw new Error(`${preview.name} popup does not hide dismissed onboarding.`);
      if (result.bodyWidth !== 560) throw new Error(`${preview.name} popup does not use the 560px desktop width.`);
      if (result.scrollWidth > result.viewportWidth) throw new Error(`${preview.name} popup overflows horizontally.`);
      if (!result.grid.includes(" ")) throw new Error(`${preview.name} popup fields did not stay on one row.`);
      const screenshot = await send(socket, "Page.captureScreenshot", { format: "png" });
      const outputPath = join(tmpdir(), `siderate-popup-${preview.name}.png`);
      await writeFile(outputPath, screenshot.data, "base64");
      console.log(`${preview.name}: ${JSON.stringify(result)} ${outputPath}`);
    }
  } finally {
    socket.close();
  }
} finally {
  edge.kill();
  if (edge.exitCode === null) await new Promise(resolveExit => edge.once("exit", resolveExit));
  await removeProfile();
}
