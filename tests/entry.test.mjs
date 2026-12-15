import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const main = join(dirname(fileURLToPath(import.meta.url)), "..", "main.ts");

function solve(input) {
  const r = spawnSync(process.execPath, [main], { input, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
}

test("small graph picks the cheapest spanning tree", () => {
  assert.equal(solve("4 5\n0 1 1\n1 2 2\n2 3 3\n0 3 10\n0 2 4\n"), "6");
});

test("disconnected graph prints -1", () => {
  assert.equal(solve("4 2\n0 1 5\n2 3 7\n"), "-1");
  assert.equal(solve("3 0\n"), "-1");
});

test("single vertex prints 0", () => {
  assert.equal(solve("1 0\n"), "0");
  assert.equal(solve("1 1\n0 0 9\n"), "0");
});

test("equal weights, parallel edges, self-loops, negative weights", () => {
  // Every edge weighs 5; any spanning tree of 4 vertices totals 15.
  assert.equal(solve("4 6\n0 1 5\n1 2 5\n2 3 5\n0 3 5\n0 2 5\n1 3 5\n"), "15");
  // Parallel edges: take the cheaper 0-1; the self-loop is ignored.
  assert.equal(solve("2 3\n0 1 8\n0 1 3\n0 0 -100\n"), "3");
  // Negative weights are taken first.
  assert.equal(solve("3 3\n0 1 -4\n1 2 -2\n0 2 10\n"), "-6");
});

test("large weights stay exact beyond 32 bits", () => {
  assert.equal(
    solve("3 3\n0 1 4000000000\n1 2 4000000000\n0 2 9000000000\n"),
    "8000000000",
  );
});

test("generated large graph: correct shape and fast enough", () => {
  // Deterministic pseudo-random graph: a spanning chain guarantees
  // connectivity; 300k extra edges exercise the radix-sort path.
  const V = 50000;
  const extra = 300000;
  let seed = 123456789;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const lines = [`${V} ${V - 1 + extra}`];
  for (let i = 1; i < V; i++) lines.push(`${i - 1} ${i} ${1 + ((rnd() * 1000) | 0)}`);
  for (let i = 0; i < extra; i++) {
    lines.push(`${(rnd() * V) | 0} ${(rnd() * V) | 0} ${1 + ((rnd() * 1000) | 0)}`);
  }
  const input = lines.join("\n") + "\n";
  const start = performance.now();
  const out = solve(input);
  const ms = performance.now() - start;
  const total = Number(out);
  assert.ok(Number.isInteger(total) && total >= V - 1 && total <= (V - 1) * 1000, out);
  assert.ok(ms < 5000, `large graph took ${ms.toFixed(0)}ms`);
});
