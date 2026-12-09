import subprocess
import unittest
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]
JSC_BIN = Path("/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc")


class TestFrontendJavaScriptSuite(unittest.TestCase):
    def test_all_js_modules_have_zero_syntax_errors(self):
        self.assertTrue(JSC_BIN.exists(), "macOS WebKit jsc binary expected")
        js_files = sorted((ROOT_DIR / "src" / "js").glob("*.js")) + [ROOT_DIR / "tests" / "test_frontend_logic.js"]
        self.assertGreaterEqual(len(js_files), 8)

        # Parse every JS file via WebKit Function constructor without executing DOM bootstrap
        checker_code = (
            "var files = "
            + repr([str(p) for p in js_files])
            + ";\n"
            "for (var i = 0; i < files.length; i++) {\n"
            "  var src = readFile(files[i]);\n"
            "  new Function(src);\n"
            "}\n"
            "print('[SYNTAX OK] Parsed ' + files.length + ' JS files with 0 errors.');\n"
        )
        proc = subprocess.run(
            [str(JSC_BIN), "-e", checker_code],
            cwd=str(ROOT_DIR),
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, f"JS syntax check failed:\n{proc.stderr}\n{proc.stdout}")
        self.assertIn("[SYNTAX OK]", proc.stdout)

    def test_frontend_unit_integration_and_boundary_suite(self):
        proc = subprocess.run(
            [str(JSC_BIN), "tests/test_frontend_logic.js"],
            cwd=str(ROOT_DIR),
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 0, f"Frontend logic test failed:\n{proc.stderr}\n{proc.stdout}")
        self.assertIn("[OK]", proc.stdout)


if __name__ == "__main__":
    unittest.main()
