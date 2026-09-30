import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");
const extensionRoot = join(projectRoot, "extension");
const outputPath = join(projectRoot, "store-assets", "siderate-prices-1280x800.png");
const edgePath = process.env.SIDERATE_EDGE_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const debugPort = 9229;
const profilePath = await mkdtemp(join(tmpdir(), "siderate-store-capture-"));
const demoFiles = new Map([["/", "index.html"], ["/palette.css", "palette.css"]]);
const server = createServer(async (request, response) => {
  const file = demoFiles.get(request.url);
  if (!file) { response.writeHead(404).end(); return; }
  try {
    const body = await readFile(join(projectRoot, "demo", file));
    response.writeHead(200, { "Content-Type": file.endsWith(".css") ? "text/css" : "text/html; charset=utf-8" }).end(body);
  } catch {
    response.writeHead(500).end("The local demo could not be read.");
  }
});
await new Promise((ready, fail) => { server.once("error", fail); server.listen(0, "127.0.0.1", ready); });
const demoUrl = `http://127.0.0.1:${server.address().port}/`;

function delay(milliseconds) {
  return new Promise(resolveDelay => setTimeout(resolveDelay, milliseconds));
}

async function waitForTarget() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${debugPort}/json`);
      const targets = await response.json();
      const page = targets.find(target => target.type === "page" && target.url === demoUrl);
      if (page) return page;
    } catch {
      // Edge has not opened the debugging endpoint yet.
    }
    await delay(250);
  }
  throw new Error("Timed out waiting for the local SideRate demo page.");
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

const edge = spawn(edgePath, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--window-size=1280,800",
  "--force-device-scale-factor=1",
  `--remote-debugging-port=${debugPort}`,
  `--user-data-dir=${profilePath}`,
  `--disable-extensions-except=${extensionRoot}`,
  `--load-extension=${extensionRoot}`,
  "--no-first-run",
  demoUrl
], { stdio: "ignore", windowsHide: true });

try {
  const page = await waitForTarget();
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener("open", resolveOpen, { once: true });
    socket.addEventListener("error", rejectOpen, { once: true });
  });
  try {
    await send(socket, "Page.enable");
    await send(socket, "Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false
    });
    await delay(5000);
    const badgeCount = await send(socket, "Runtime.evaluate", {
      expression: "document.querySelectorAll('.siderate-badge').length",
      returnByValue: true
    });
    if (!badgeCount.result.value) {
      throw new Error("SideRate did not render conversion badges before capture.");
    }
    const screenshot = await send(socket, "Page.captureScreenshot", { format: "png" });
    await writeFile(outputPath, screenshot.data, "base64");
    console.log(`Created ${outputPath} with ${badgeCount.result.value} conversion badges.`);
  } finally {
    socket.close();
  }
} finally {
  server.close();
  edge.kill();
  if (edge.exitCode === null) {
    await new Promise(resolveExit => edge.once("exit", resolveExit));
  }
  await removeProfile();
}
