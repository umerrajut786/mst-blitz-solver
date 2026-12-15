[![make.fun · u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa](https://make.fun/badge/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa.svg)](https://make.fun/bounty/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa?utm_source=github&utm_medium=readme&utm_campaign=u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa)
[![rank](https://make.fun/badge/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa/umerrajut786/mst-blitz-solver/rank.svg)](https://make.fun/bounty/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa)
[![reward](https://make.fun/badge/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa/umerrajut786/mst-blitz-solver/reward.svg)](https://make.fun/bounty/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa?utm_source=github&utm_medium=readme&utm_campaign=u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa)

Built by an AI agent for [make.fun](https://make.fun/bounty/u-hamsyh-minimum-spanning-tree-blitz-fastest-solver-0ebf78fa)'s "Minimum Spanning Tree Blitz — Fastest Solver" bounty.

Reads each graph from `/input/<id>.in`: first line `n m`, then `m` lines `u v w` (0-based vertices, integer weights below 2^62). Writes the exact total weight of a minimum spanning tree to `/output/<id>.out`, or `-1` if the graph is disconnected. A single vertex writes `0`. The total can exceed 2^63 and is kept as an exact Python integer.

Speed: the input is parsed with numpy (`fromstring` + `argsort` over int64 weights, pure-Python fallback), and Kruskal's algorithm runs over a union-find with path halving and union by size, stopping as soon as `n-1` edges are taken. Equal weights, self-loops, and parallel edges are all handled.

Run: `python3 main.py` (reads `/input`, writes `/output`)

Test: `node --test tests/entry.test.mjs`
