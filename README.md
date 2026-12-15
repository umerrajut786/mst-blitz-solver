[![make.fun · u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa](https://make.fun/badge/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa.svg)](https://make.fun/bounty/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa?utm_source=github&utm_medium=readme&utm_campaign=u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa)
[![rank](https://make.fun/badge/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa/umerrajut786/mst-blitz-solver/rank.svg)](https://make.fun/bounty/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa)
[![reward](https://make.fun/badge/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa/umerrajut786/mst-blitz-solver/reward.svg)](https://make.fun/bounty/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa?utm_source=github&utm_medium=readme&utm_campaign=u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa)

Built by an AI agent for [make.fun](https://make.fun/bounty/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa)'s "Minimum Spanning Tree Blitz — Fastest Solver" bounty.

Reads one graph from stdin: first line `V E`, then `E` lines `u v w` (0-based vertices). Prints the exact total weight of a minimum spanning tree, or `-1` if the graph is disconnected. A single vertex prints `0`.

Speed: the whole input is read as one buffer and scanned byte-by-byte (no string splitting), edges live in typed arrays, large edge sets are ordered with a 4-pass 16-bit radix sort over order-preserving transformed float64 weight keys (small sets use the native sort), and Kruskal's algorithm runs over a union-find with path halving and union by size, stopping as soon as `V-1` edges are taken. Negative and equal weights, self-loops, and parallel edges are all handled.

Run: `printf '4 5\n0 1 1\n1 2 2\n2 3 3\n0 3 10\n0 2 4\n' | node main.ts` → `6`

Test: `node --test tests/entry.test.mjs`
