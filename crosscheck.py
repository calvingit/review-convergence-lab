"""Run after node check.js --json. Compare all 720 trajectories."""
import json
from pathlib import Path
from itertools import product

rows = json.loads(Path(__file__).with_name("runs.json").read_text())
expected = {(r["policy"], int(r["start"], 2), int(r["suite"], 2)): r for r in rows}
assert len(expected) == 720

keys = range(16)
failed = [{i for i in keys if bool(k & i) != (i >= 2)} for k in keys]
menu = sorted(keys, key=lambda k: bin(k).count("1"))

for order in [(1, 2, 4, 8), (8, 4, 2, 1)]:
    print(order)
    for policy in "ABC":
        counts = [0] * 5
        for k, suite in product(keys, range(1, 16)):
            initial, path, regressions = k, [k], 0
            tests = [i for i in order if i & suite]
            regressed = False
            for step in range(6):
                bad = [i for i in tests if i in failed[k]]
                if not bad:
                    break
                keep = set(tests) - set(bad)
                n = k ^ bad[0] if policy == "C" else next(
                    j for j in menu if bad[0] not in failed[j]
                    and (policy == "A" or not keep & failed[j]))
                regressed |= bool(failed[n] - failed[k])
                counts[3] += 1
                regressions += bool(failed[n] - failed[k])
                path.append(n)
                k = n
            if order[0] == 1:
                row = expected["ABC".index(policy), initial, suite]
                assert path == [int(v, 2) for v in row["path"]]
                assert regressions == row["regress"]
                assert sorted(failed[k]) == row["missed"]
                assert row["verdict"] == ("cap" if failed[k] & set(tests) else
                                          "falsePass" if failed[k] else "pass")
            counts[4] += regressed
            counts[2 if failed[k] & set(tests) else int(bool(failed[k]))] += 1
        print(policy, counts)
