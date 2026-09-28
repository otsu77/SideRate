const assert = require("node:assert/strict");
const test = require("node:test");
const { findPrices, parseAmount, convertAmount } = require("../extension/price.js");

test("recognizes supported currency symbols", () => {
  const found = findPrices("$20, €45, £99, ¥1200, ₹500, ₩10000, ฿120, ₫200000, ₱99");
  assert.deepEqual(found.map(({ currency, value }) => [currency, value]), [
    ["USD", 20], ["EUR", 45], ["GBP", 99], ["JPY", 1200], ["INR", 500],
    ["KRW", 10000], ["THB", 120], ["VND", 200000], ["PHP", 99]
  ]);
});

test("uses the chosen currency for an ambiguous dollar symbol", () => {
  assert.deepEqual(findPrices("$20", { dollarCurrency: "CAD" }), [{ index: 0, length: 3, currency: "CAD", value: 20 }]);
  assert.deepEqual(findPrices("$20"), [{ index: 0, length: 3, currency: "USD", value: 20 }]);
});

test("recognizes ISO codes before and after an amount", () => {
  const found = findPrices("USD 20; GBP 99.50; 120 CAD; 1.250,75 EUR");
  assert.deepEqual(found.map(({ currency, value }) => [currency, value]), [
    ["USD", 20], ["GBP", 99.5], ["CAD", 120], ["EUR", 1250.75]
  ]);
});

test("supports decimal, grouped, and space-separated number formats", () => {
  assert.equal(parseAmount("999"), 999);
  assert.equal(parseAmount("999.99"), 999.99);
  assert.equal(parseAmount("999,99"), 999.99);
  assert.equal(parseAmount("1,999.99"), 1999.99);
  assert.equal(parseAmount("1.999,99"), 1999.99);
  assert.equal(parseAmount("1 999,99"), 1999.99);
  assert.equal(parseAmount("1,000,000"), 1000000);
});

test("rejects prices embedded in words, zero values, and values outside a safe range", () => {
  const input = "SAVEUSD20, version 2.5, $0, USD 0.00, USD 1000000000000, itemABC 50";
  assert.deepEqual(findPrices(input), []);
});

test("keeps exact match position and length for DOM insertion", () => {
  const text = "From €45 monthly";
  assert.deepEqual(findPrices(text), [{ index: 5, length: 3, currency: "EUR", value: 45 }]);
});

test("converts through a EUR base without mutating the rate table", () => {
  const rates = Object.freeze({ EUR: 1, USD: 1.2, THB: 36, GBP: 0.8 });
  assert.equal(convertAmount(20, "USD", "THB", rates), 600);
  assert.equal(convertAmount(80, "GBP", "USD", rates), 120);
  assert.equal(convertAmount(45, "EUR", "EUR", rates), 45);
});

test("returns null for unavailable, malformed, or non-finite conversion inputs", () => {
  const rates = { EUR: 1, USD: 1.2 };
  assert.equal(convertAmount(20, "USD", "THB", rates), null);
  assert.equal(convertAmount(20, "XXX", "USD", rates), null);
  assert.equal(convertAmount(NaN, "USD", "EUR", rates), null);
  assert.equal(convertAmount(Infinity, "USD", "EUR", rates), null);
  assert.equal(convertAmount(20, "USD", "EUR", null), null);
});

