const assert = require("node:assert/strict");
const test = require("node:test");
const { findPrices, parseAmount, convertAmount } = require("../extension/price.js");

test("recognizes common symbol and currency code prices", () => {
  assert.deepEqual(findPrices("Plus $20, Business €45, Pro GBP 99.50, 120 CAD and KWD 1.50").map(({ currency, value }) => [currency, value]), [
    ["USD", 20], ["EUR", 45], ["GBP", 99.5], ["CAD", 120], ["KWD", 1.5]
  ]);
});

test("parses common thousands and decimal formats", () => {
  assert.equal(parseAmount("1,299.99"), 1299.99);
  assert.equal(parseAmount("1.299,99"), 1299.99);
  assert.equal(parseAmount("1 299,99"), 1299.99);
  assert.equal(parseAmount("2,500"), 2500);
});

test("does not interpret embedded text or bare numbers as prices", () => {
  assert.deepEqual(findPrices("SAVEUSD20, version 2.5, order #50"), []);
});

test("does not interpret title-case product words as ISO currency codes", () => {
  assert.deepEqual(findPrices("Dell 24 All-in-One"), []);
});

test("converts between two non-EUR currencies through the shared base", () => {
  const rates = { EUR: 1, USD: 1.2, THB: 36 };
  assert.equal(convertAmount(20, "USD", "THB", rates), 600);
  assert.equal(convertAmount(20, "USD", "KWD", rates), null);
});
