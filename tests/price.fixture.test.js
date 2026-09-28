const assert = require("node:assert/strict");
const test = require("node:test");
const { findPrices } = require("../extension/price.js");

test("recognizes SaaS, shopping, travel, and booking price fixtures", () => {
  const fixtures = [
    ["Starter $29 per month, Business €1.299,99 annually", [["USD", 29], ["EUR", 1299.99]]],
    ["Was USD 1,299.00, now CAD 49.99", [["USD", 1299], ["CAD", 49.99]]],
    ["From THB 3,500 or VND 1 299 000", [["THB", 3500], ["VND", 1299000]]],
    ["From €125 per night, with GBP 89 due today", [["EUR", 125], ["GBP", 89]]]
  ];
  for (const [text, expected] of fixtures) {
    assert.deepEqual(findPrices(text).map(({ currency, value }) => [currency, value]), expected);
  }
});

test("does not treat marketing copy or quantities as prices", () => {
  assert.deepEqual(findPrices("SaveUSD20, 24-hour support, version 2.5, 50 rooms"), []);
});
