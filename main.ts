import { readFileSync } from "node:fs";

// Minimum spanning tree total via Kruskal's algorithm, tuned for speed:
// - stdin is read as a single Buffer and scanned byte-by-byte for numbers
//   (no split / parseInt / string allocation in the hot path);
// - edges live in typed arrays (Int32 endpoints, Float64 weights);
// - large edge sets are ordered by a 4-pass 16-bit LSD radix sort over
//   order-preserving transformed float64 keys, which is O(E) and handles
//   negative, equal, fractional, and very large weights uniformly;
// - union-find uses path halving + union by size, and the scan stops the
//   moment V-1 edges have been taken.
// Prints the MST total, 0 for V <= 1, or -1 when disconnected.

const buf = readFileSync(0);
const len = buf.length;
let pos = 0;

// Next number in the buffer, or NaN at end of input. Handles an optional
// sign, integer and fractional parts, and an exponent.
function nextNumber(): number {
  while (pos < len) {
    const c = buf[pos];
    if ((c >= 48 && c <= 57) || c === 45 || c === 43) break;
    pos++;
  }
  if (pos >= len) return NaN;
  let sign = 1;
  const first = buf[pos];
  if (first === 45) { sign = -1; pos++; }
  else if (first === 43) { pos++; }
  let value = 0;
  while (pos < len) {
    const c = buf[pos];
    if (c < 48 || c > 57) break;
    value = value * 10 + (c - 48);
    pos++;
  }
  if (pos < len && buf[pos] === 46) { // '.'
    pos++;
    let scale = 0.1;
    while (pos < len) {
      const c = buf[pos];
      if (c < 48 || c > 57) break;
      value += (c - 48) * scale;
      scale *= 0.1;
      pos++;
    }
  }
  if (pos < len && (buf[pos] === 101 || buf[pos] === 69)) { // 'e' / 'E'
    let p = pos + 1;
    let expSign = 1;
    if (p < len && (buf[p] === 45 || buf[p] === 43)) {
      if (buf[p] === 45) expSign = -1;
      p++;
    }
    if (p < len && buf[p] >= 48 && buf[p] <= 57) {
      let exp = 0;
      while (p < len && buf[p] >= 48 && buf[p] <= 57) {
        exp = exp * 10 + (buf[p] - 48);
        p++;
      }
      value *= Math.pow(10, expSign * exp);
      pos = p;
    }
  }
  return sign * value;
}

const V = nextNumber() | 0;
const declaredE = nextNumber() | 0;

if (!(V > 1)) {
  process.stdout.write("0\n");
} else {
  const cap = declaredE > 0 ? declaredE : 0;
  const U = new Int32Array(cap);
  const To = new Int32Array(cap);
  const weight = new Float64Array(cap);
  let E = 0;
  for (let i = 0; i < cap; i++) {
    const u = nextNumber();
    if (Number.isNaN(u)) break;
    const v = nextNumber();
    const w = nextNumber();
    if (Number.isNaN(v) || Number.isNaN(w)) break;
    U[E] = u | 0;
    To[E] = v | 0;
    weight[E] = w;
    E++;
  }

  // Order edge indices by ascending weight.
  let order: Uint32Array;
  if (E < 20000) {
    const idx = new Array<number>(E);
    for (let i = 0; i < E; i++) idx[i] = i;
    idx.sort((a, b) => (weight[a] < weight[b] ? -1 : weight[a] > weight[b] ? 1 : 0));
    order = Uint32Array.from(idx);
  } else {
    // Order-preserving transform of float64 bits: flip the sign bit for
    // non-negative values, flip every bit for negative values. The result
    // compares correctly as an unsigned 64-bit integer.
    const words = new Uint32Array(weight.buffer, weight.byteOffset, cap * 2);
    const keyLo = new Uint32Array(E);
    const keyHi = new Uint32Array(E);
    for (let i = 0; i < E; i++) {
      const lo = words[2 * i];
      const hi = words[2 * i + 1];
      if (hi & 0x80000000) {
        keyLo[i] = ~lo;
        keyHi[i] = ~hi;
      } else {
        keyLo[i] = lo;
        keyHi[i] = hi ^ 0x80000000;
      }
    }
    let src = new Uint32Array(E);
    let dst = new Uint32Array(E);
    for (let i = 0; i < E; i++) src[i] = i;
    const count = new Uint32Array(65536);
    for (let pass = 0; pass < 4; pass++) {
      count.fill(0);
      const keys = pass < 2 ? keyLo : keyHi;
      const shift = (pass & 1) * 16;
      for (let i = 0; i < E; i++) count[(keys[src[i]] >>> shift) & 0xffff]++;
      let sum = 0;
      for (let i = 0; i < 65536; i++) {
        const c = count[i];
        count[i] = sum;
        sum += c;
      }
      for (let i = 0; i < E; i++) {
        const e = src[i];
        dst[count[(keys[e] >>> shift) & 0xffff]++] = e;
      }
      const tmp = src;
      src = dst;
      dst = tmp;
    }
    order = src; // 4 passes: back in the original buffer
  }

  const parent = new Int32Array(V);
  const size = new Int32Array(V);
  for (let i = 0; i < V; i++) {
    parent[i] = i;
    size[i] = 1;
  }

  let total = 0;
  let taken = 0;
  const need = V - 1;
  for (let i = 0; i < E && taken < need; i++) {
    const e = order[i];
    let a = U[e];
    let b = To[e];
    if (a === b || a < 0 || b < 0 || a >= V || b >= V) continue;
    // Find with path halving.
    while (parent[a] !== a) {
      parent[a] = parent[parent[a]];
      a = parent[a];
    }
    while (parent[b] !== b) {
      parent[b] = parent[parent[b]];
      b = parent[b];
    }
    if (a === b) continue;
    if (size[a] < size[b]) {
      const t = a;
      a = b;
      b = t;
    }
    parent[b] = a;
    size[a] += size[b];
    total += weight[e];
    taken++;
  }

  if (taken < need) {
    process.stdout.write("-1\n");
  } else if (Number.isInteger(total)) {
    // Avoid exponent notation for very large integer totals.
    process.stdout.write((Math.abs(total) < 1e21 ? String(total) : BigInt(total).toString()) + "\n");
  } else {
    process.stdout.write(String(Number(total.toPrecision(15))) + "\n");
  }
}
