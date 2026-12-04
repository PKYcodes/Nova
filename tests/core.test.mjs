import test from "node:test";
import assert from "node:assert/strict";
import { evaluateExpression, trimNumber } from "../app/src/main/assets/src/core/engine.js";
import { formatNumber } from "../app/src/main/assets/src/core/format.js";
import { numberToWordsFull } from "../app/src/main/assets/src/core/numberWords.js";

test("BODMAS expression evaluation", () => {
  const res = evaluateExpression(["10", "+", "5", "×", "2"]);
  assert.equal(res.error, false);
  assert.equal(res.result, "20");
  assert.equal(res.steps.length, 2);
});

test("Division by zero returns error", () => {
  const res = evaluateExpression(["10", "÷", "0"]);
  assert.equal(res.error, true);
});

test("formatNumber handles Indian, International, and scientific notation", () => {
  assert.equal(formatNumber("1234567.89", "indian"), "12,34,567.89");
  assert.equal(formatNumber("1234567.89", "intl"), "1,234,567.89");
  assert.equal(formatNumber("1e+24", "indian"), "1e+24");
  assert.equal(formatNumber("1e-9", "indian"), "1e-9");
  assert.equal(formatNumber("Error", "indian"), "Error");
});

test("numberToWordsFull handles large numbers and scientific notation without undefined", () => {
  const en10kCr = numberToWordsFull("100000000000", "en");
  assert.ok(!en10kCr.includes("undefined"), `Got: ${en10kCr}`);
  assert.equal(en10kCr, "Ten Thousand Crore");

  const hi10kCr = numberToWordsFull("100000000000", "hi");
  assert.ok(!hi10kCr.includes("undefined"), `Got: ${hi10kCr}`);
  assert.equal(hi10kCr, "दस हज़ार करोड़");

  const sciEn = numberToWordsFull("1e+24", "en");
  assert.equal(sciEn, "One Times Ten to the Power Twenty Four");

  assert.equal(numberToWordsFull("0.05", "en"), "Zero Point Zero Five");
  assert.equal(numberToWordsFull("0.05", "hi"), "शून्य दशमलव शून्य पांच");
});
