import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const palette = JSON.parse(await readFile(join(root, "brand/palette.json"), "utf8"));
const degrees = palette.hueShiftDegrees;
assert(Number.isFinite(degrees) && Math.abs(degrees) <= 360, "hueShiftDegrees must be between -360 and 360.");
const cosine = Math.cos(degrees * Math.PI / 180);
const sine = Math.sin(degrees * Math.PI / 180);
// Same hue rotation as SVG's feColorMatrix; preserves alpha in the PNG generator.
// ponytail: rotates the whole raster logo; use a vector master for independent letter and background colors.
const matrix = [
  [.213 + cosine * .787 - sine * .213, .715 - cosine * .715 - sine * .715, .072 - cosine * .072 + sine * .928],
  [.213 - cosine * .213 + sine * .143, .715 + cosine * .285 + sine * .140, .072 - cosine * .072 - sine * .283],
  [.213 - cosine * .213 - sine * .787, .715 - cosine * .715 + sine * .715, .072 + cosine * .928 + sine * .072]
];
const channels = hex => {
  assert(/^#[\da-f]{6}$/i.test(hex), `Expected a six-digit hex color, got ${hex}.`);
  return [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16));
};
const rotate = hex => {
  const rgb = channels(hex);
  return "#" + matrix.map(row => Math.max(0, Math.min(255, Math.round(row.reduce((sum, value, i) => sum + value * rgb[i], 0)))).toString(16).padStart(2, "0")).join("");
};
function resolveColors(value) {
  return Object.fromEntries(Object.entries(value).map(([key, color]) => {
    if (typeof color === "object") return [key, resolveColors(color)];
    channels(color);
    return [key, ["warning", "danger", "success"].includes(key) ? color : rotate(color)];
  }));
}
const colors = Object.fromEntries(Object.entries(palette).filter(([key]) => key !== "hueShiftDegrees").map(([key, value]) => [key, resolveColors(value)]));
const luminance = hex => channels(hex).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
function contrast(foreground, background, label) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  const ratio = (values[0] + .05) / (values[1] + .05);
  assert(ratio >= 4.5, `${label} contrast is ${ratio.toFixed(2)}:1; adjust palette colors to reach 4.5:1.`);
}
for (const [mode, overrides] of Object.entries(colors.popup)) {
  const p = { ...colors.popup.light, ...overrides };
  for (const [ink, surface] of [["ink", "canvas"], ["muted", "canvas"], ["ink", "control"], ["muted", "preview"], ["selection-ink", "brand"], ["selection-ink", "brand-strong"]]) contrast(p[ink], p[surface], `Popup ${mode}: ${ink} on ${surface}`);
  contrast(colors.badge[mode].ink, colors.badge[mode].background, `Badge ${mode}`);
}
contrast(colors.promo.ink, colors.promo.surface, "Promo headline");
contrast(colors.promo.muted, colors.promo.surface, "Promo supporting text");
const rgba = (hex, alpha) => `rgba(${channels(hex).join(", ")}, ${alpha})`;
const cssValue = (name, value) => name.endsWith("thumb-shadow") ? rgba(value, .18) : value;
const declarations = (tokens, prefix = "") => Object.entries(tokens).map(([key, value]) => `  --${prefix}${key}: ${cssValue(key, value)};`).join("\n");
const banner = "/* Generated from brand/palette.json by npm run brand. */\n";
const badge = (mode, alpha) => declarations({ ...colors.badge[mode], border: rgba(colors.badge[mode].border, alpha) }, "siderate-badge-");
const outputs = new Map([
  ["extension/palette.css", `${banner}:root {\n${declarations(colors.popup.light)}\n}\n:root[data-theme="dark"] {\n${declarations(colors.popup.dark)}\n}\n`],
  ["extension/badge-palette.css", `${banner}.siderate-badge {\n${badge("light", .25)}\n}\n@media (prefers-color-scheme: dark) {\n  .siderate-badge {\n${badge("dark", .3)}\n  }\n}\n`],
  ["demo/palette.css", `${banner}:root {\n${declarations(colors.demo)}\n}\n`]
]);
const designPath = join(root, "DESIGN.md");
const design = (await readFile(designPath, "utf8")).replace(/\r\n/g, "\n");
assert(/\ncolors:\n[\s\S]*?(?=\ntypography:)/.test(design), "DESIGN.md must contain its colors section before typography.");
const designColors = [
  ...Object.entries(colors.popup).flatMap(([mode, tokens]) => Object.entries(tokens).map(([name, hex]) => [`${mode}-${name}`, hex])),
  ...Object.entries(colors.badge).flatMap(([mode, tokens]) => Object.entries(tokens).map(([name, hex]) => [`badge-${mode}-${name}`, hex])),
  ...Object.entries(colors.demo).map(([name, hex]) => [`demo-${name}`, hex]),
  ...Object.entries(colors.promo).map(([name, hex]) => [`promo-${name}`, hex])
].map(([name, hex]) => `  ${name}: "${cssValue(name, hex)}"`).join("\n");
outputs.set("DESIGN.md", design.replace(/\ncolors:\n[\s\S]*?(?=\ntypography:)/, `\ncolors:\n  # Generated from brand/palette.json by npm run brand.\n${designColors}\n`));
if (process.argv.includes("--check")) {
  for (const [path, expected] of outputs) assert.equal((await readFile(join(root, path), "utf8")).replace(/\r\n/g, "\n"), expected, `${path} is stale. Run npm run brand.`);
  if (degrees === 0) assert.deepEqual(await readFile(join(root, "brand/logo-source.png")), await readFile(join(root, "extension/icons/siderate-logo.png")), "The logo differs from its source. Run npm run brand.");
  console.log("Brand colors meet contrast checks; generated CSS and design tokens are current.");
} else {
  for (const [path, css] of outputs) await writeFile(join(root, path), css);
  const temporary = await mkdtemp(join(tmpdir(), "siderate-brand-"));
  try {
    const colorsPath = join(temporary, "colors.json");
    await writeFile(colorsPath, JSON.stringify({ ...colors, hueShiftDegrees: degrees, logoMatrix: matrix }));
    for (const args of [
      ["generate-extension-icons.ps1", "-PalettePath", colorsPath],
      ["generate-store-assets.ps1", "-PalettePath", colorsPath]
    ]) {
      const result = spawnSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(root, "scripts", args[0]), ...args.slice(1)], { stdio: "inherit", windowsHide: true });
      if (result.error) throw result.error;
      assert.equal(result.status, 0, `${args[0]} failed.`);
    }
    console.log("Updated popup, badges, demo, SR logo, toolbar icons, and promo tile.");
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}
