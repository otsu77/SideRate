const assert = require("node:assert/strict");
const test = require("node:test");
const { acceptsPriceElement } = require("../extension/content.js");

test("limits Best Buy conversions to the primary customer price", () => {
  const primary = { closest: selector => selector.includes("priceView-hero-price") ? primary : null };
  const secondary = { closest: () => null };
  assert.equal(acceptsPriceElement(true, primary), true);
  assert.equal(acceptsPriceElement(true, secondary), false);
  assert.equal(acceptsPriceElement(false, secondary), true);
});
