import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Node's native TypeScript support needs extensions; Vite resolves them automatically.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./constants" && context.parentURL?.endsWith("/src/shared/verdict.ts")) {
      return nextResolve("./constants.ts", context);
    }
    return nextResolve(specifier, context);
  },
});

const { overallVerdict } = await import("../src/shared/verdict.ts");

function reading(liveStatus, cruxStatus, metric = "LCP") {
  return { metric, liveStatus, cruxStatus, liveValue: null, cruxP75: null, sentence: "" };
}

test("good field data wins over a poor live reading", () => {
  assert.equal(overallVerdict([reading("poor", "good")]), "healthy");
});

test("field data needing improvement wins over a poor live reading", () => {
  assert.equal(overallVerdict([reading("poor", "needs-improvement")]), "needs-attention");
});

test("poor field data wins over a good live reading", () => {
  assert.equal(overallVerdict([reading("good", "poor")]), "at-risk");
});

test("fall back to live data if field data is unavailable or pending", () => {
  assert.equal(overallVerdict([reading("poor", "no-data")]), "at-risk");
  assert.equal(overallVerdict([reading("needs-improvement", "pending")]), "needs-attention");
});

test("the worst effective status wins across metrics", () => {
  assert.equal(overallVerdict([
    reading("poor", "good", "LCP"),
    reading("good", "poor", "CLS"),
    reading("good", "no-data", "INP"),
  ]), "at-risk");
});
