"""Regression coverage for working-tree selection and review freshness."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().with_name("review-scope.py")


class WorkingTreeReview(unittest.TestCase):
    def test_later_frames_cannot_supply_missing_evidence(self):
        from editorial import passages
        rows = list(passages({"lesson": "demo", "section": "rates", "frames": ["First result", "Later explanation"]}))
        self.assertEqual([r["text"] for r in rows], ["First result", "Later explanation"])
        self.assertEqual([r["part"] for r in rows], [1, 2])

    def test_clear_requires_a_reconstruction_with_visible_evidence(self):
        from editorial import assess
        from unittest.mock import patch
        clear = {"verdict": "clear", "quote": "", "feedback": ""}
        result = {"verdict": "clear", "answer": "Use the difference in the two lengths.", "missing": "", "citations": ["Subtract the starting length from the final length."]}
        passage = "Read the ruler.\nSubtract the starting length from the final length."
        with patch("editorial.query_model", side_effect=[clear,result]):
            self.assertEqual(assess(passage)["citations"], [passage.splitlines()[1]])
        for invalid in (dict(result, citations=[]), dict(result, citations=["invented"]), dict(result, answer="")):
            with patch("editorial.query_model", side_effect=[clear,invalid]), self.assertRaises(ValueError):
                assess(passage)

    def test_clock_rate_cannot_pass_on_the_final_formula_alone(self):
        from editorial import assess, missing_measurements
        from unittest.mock import patch
        with patch("editorial.query_model", side_effect=AssertionError("must catch before inference")):
            row = assess("The ruler approaches 6. The clock gives 2 cm/s. 6 × 2 = 12.", example="square-clock")
            self.assertIn("elapsed time", row["findings"][0]["reason"])
        self.assertFalse(missing_measurements(["During 0.10 s the side went from 3 to 3.20 cm and the area from 9 to 10.24 cm²"], "square-clock"))

    def test_a_correct_answer_with_unrelated_citations_is_flagged(self):
        from editorial import assess
        from unittest.mock import patch
        distractor = "How quickly is it changing?"
        passage = distractor + "\nThe ruler shows a gain of 0.2 cm in 0.1 seconds. The area gained is 1.24 cm²."
        result = {"verdict":"clear","answer":"The product is 12.4.", "missing":"","citations":[distractor]}
        with patch("editorial.query_model", return_value=result):
            self.assertIn("did not cite", assess(passage, "Which measurements?", "square-clock")["findings"][0]["reason"])

    def test_lesson_and_shared_changes(self):
        tmp = Path("outputs/tmp")
        tmp.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=tmp) as directory:
            root = Path(directory)
            def git(*args):
                subprocess.run(["git", "-C", directory, *args], check=True, capture_output=True)
            def scope(*args):
                return json.loads(subprocess.check_output([sys.executable, SCRIPT, *args], cwd=root))
            git("init", "-b", "main")
            for name in ("one", "two"):
                lesson = root / "lessons" / name
                lesson.mkdir(parents=True)
                (lesson / "lesson.json").write_text(json.dumps({"id": name}))
            git("add", "lessons")
            git("-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "seed")
            frozen = scope("snapshot")
            state = root / "outputs/editorial/results.json"
            state.parent.mkdir(parents=True)
            state.write_text(json.dumps({key: {"lesson": key, "revision": value, "status": "Passed"}
                                         for key, value in frozen.items()}))
            self.assertEqual(scope(), [])
            content = root / "lessons/one/content.json"
            content.write_text("untracked")
            self.assertEqual(scope(), ["one"])
            git("add", str(content.relative_to(root)))
            self.assertEqual(scope(), ["one"])
            content.write_text("unstaged edit")
            self.assertFalse(next(r for r in scope("status") if r["lesson"] == "one")["current"])
            shared = root / "web/src/shared.ts"
            shared.parent.mkdir(parents=True)
            shared.write_text("shared")
            self.assertEqual(set(scope()), set(frozen))


if __name__ == "__main__":
    unittest.main()
