import test from "node:test";
import assert from "node:assert/strict";

import { parseRequestSequence, sampleSequence, simulate } from "../src/sim.js";

test("parseRequestSequence handles comma and whitespace", () => {
  const seq = parseRequestSequence("A, B  C\nD");
  assert.deepEqual(seq, ["A", "B", "C", "D"]);
});

test("LRU basic behavior", () => {
  const result = simulate("lru", 2, ["A", "B", "A", "C", "A", "B"]);
  assert.equal(result.hitCount, 2);
  assert.equal(result.missCount, 4);
  assert.deepEqual(result.finalCache.sort(), ["A", "B"]);
});

test("FIFO evicts oldest inserted", () => {
  const result = simulate("fifo", 2, ["A", "B", "C"]);
  const third = result.steps[2];
  assert.equal(third.evicted, "A");
});

test("LFU evicts least frequent key", () => {
  const result = simulate("lfu", 2, ["A", "B", "A", "C"]);
  const fourth = result.steps[3];
  assert.equal(fourth.evicted, "B");
});

test("sampleSequence returns non-empty array", () => {
  const seq = sampleSequence();
  assert.ok(Array.isArray(seq));
  assert.ok(seq.length > 0);
});

test("simulate validates capacity", () => {
  assert.throws(() => simulate("lru", 0, ["A"]));
});
