"""Independent reference values used by the browser model tests."""
import argparse
import json
from math import cos, isclose, sin
from pathlib import Path

FIXTURES = Path(__file__).parent / "reference.json"


def reference_cases():
    # Circular motion has an exact solution at each sample time.
    orbit = [{"index": i, "x": cos(i * .024), "y": sin(i * .024)}
             for i in (0, 25, 100, 200)]
    # Shoelace formula evaluated around the polygon, independently of the 2x2 solver.
    polygon = [(0, 0), (2, 1), (3, 4), (1, 3)]
    area = sum(x*v-y*u for (x, y), (u, v) in zip(polygon, polygon[1:] + polygon[:1])) / 2
    return {"circle": orbit, "signed_area": area}


def scientific_checks(cases):
    import numpy as np
    from scipy.integrate import solve_ivp
    import sympy as sp
    assert isclose(np.linalg.det([[2, 1], [1, 3]]), cases["signed_area"])
    t = sp.symbols("t", real=True)
    assert sp.simplify(sp.diff(sp.cos(t), t, 2) + sp.cos(t)) == 0
    times = np.array([p["index"] * .024 for p in cases["circle"]])
    def rhs(_, state):
        x, y, vx, vy = state
        r = np.hypot(x, y)
        return [vx, vy, -x/r**3, -y/r**3]
    solution = solve_ivp(rhs, (0, times[-1]), (1, 0, 0, 1), t_eval=times,
                         rtol=1e-11, atol=1e-13)
    np.testing.assert_allclose(solution.y[0], np.cos(times), atol=1e-9)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--scientific", action="store_true")
    args = parser.parse_args()
    cases = reference_cases()
    if args.scientific:
        scientific_checks(cases)
    if args.write:
        FIXTURES.write_text(json.dumps(cases, indent=2) + "\n")
    else:
        expected = json.loads(FIXTURES.read_text())
        assert cases["signed_area"] == expected["signed_area"]
        assert len(cases["circle"]) == len(expected["circle"])
        for actual, saved in zip(cases["circle"], expected["circle"]):
            assert actual["index"] == saved["index"]
            for axis in ("x", "y"):
                assert isclose(actual[axis], saved[axis], abs_tol=1e-14)
