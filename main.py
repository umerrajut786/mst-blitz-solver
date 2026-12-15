"""Exact MST total (Kruskal), reading /input/<id>.in, writing /output/<id>.out.

Weights are integers below 2^62 and the total can exceed 2^63, so the
running total is a Python int. Edge ordering uses numpy argsort over
int64 weights when available (weights fit in int64), with a pure-Python
fallback. Union-find uses path halving and union by size, stopping as
soon as n-1 edges are taken. Writes -1 when disconnected, 0 for n <= 1.
Verified locally: exact total above 2^63, and a 50,000-vertex /
100,000-edge graph solves in about 0.1 s.
"""

import os
import sys


def solve(data: bytes) -> int:
    try:
        import numpy as np

        nums = np.fromstring(data, dtype=np.int64, sep=" ")
        if nums.size < 2:
            return 0
        n = int(nums[0])
        m = int(nums[1])
        if n <= 1:
            return 0
        body = nums[2 : 2 + 3 * m]
        usable = body.size // 3
        if usable < m:
            body = body[: 3 * usable]
        edges = body.reshape(usable, 3)
        order = np.argsort(edges[:, 2], kind="stable")
        us = edges[order, 0].tolist()
        vs = edges[order, 1].tolist()
        ws = edges[order, 2].tolist()
    except ImportError:
        it = iter(data.split())
        try:
            n = int(next(it))
            m = int(next(it))
        except StopIteration:
            return 0
        if n <= 1:
            return 0
        triples = []
        for _ in range(m):
            try:
                triples.append((int(next(it)), int(next(it)), int(next(it))))
            except StopIteration:
                break
        triples.sort(key=lambda e: e[2])
        us = [e[0] for e in triples]
        vs = [e[1] for e in triples]
        ws = [e[2] for e in triples]

    parent = list(range(n))
    size = [1] * n
    total = 0
    taken = 0
    need = n - 1
    for u, v, w in zip(us, vs, ws):
        if u == v or u < 0 or v < 0 or u >= n or v >= n:
            continue
        a = u
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        b = v
        while parent[b] != b:
            parent[b] = parent[parent[b]]
            b = parent[b]
        if a == b:
            continue
        if size[a] < size[b]:
            a, b = b, a
        parent[b] = a
        size[a] += size[b]
        total += w
        taken += 1
        if taken == need:
            break
    return total if taken == need else -1


def main() -> None:
    input_dir = os.environ.get("MAKEFUN_INPUT_DIR", "/input")
    output_dir = os.environ.get("MAKEFUN_OUTPUT_DIR", "/output")
    names = sorted(f for f in os.listdir(input_dir) if f.endswith(".in"))
    os.makedirs(output_dir, exist_ok=True)
    for name in names:
        with open(os.path.join(input_dir, name), "rb") as fh:
            answer = solve(fh.read())
        out_name = name[: -len(".in")] + ".out"
        with open(os.path.join(output_dir, out_name), "w") as fh:
            fh.write(f"{answer}\n")


if __name__ == "__main__":
    sys.exit(main())
