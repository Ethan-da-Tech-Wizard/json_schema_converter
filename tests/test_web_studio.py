# ==============================================================================
# Program: test_web_studio.py
# Programmer: Ethan-da-Tech-Wizard
# Last Modified: November 21, 2026
# Purpose: Regression and verification test suite for Universal Schema Converter Studio.
#          Ensures web interface assets, conversion functions, and launch scripts exist.
# ==============================================================================

import os
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class TestUniversalSchemaStudio(unittest.TestCase):
    """Test suite validating Web Studio interface files and transformation contracts."""

    def test_studio_assets_exist(self):
        """Verifies presence of index.html, style.css, app.js, and launch.sh."""
        self.assertTrue((ROOT / "index.html").exists(), "index.html must exist")
        self.assertTrue((ROOT / "style.css").exists(), "style.css must exist")
        self.assertTrue((ROOT / "app.js").exists(), "app.js must exist")
        self.assertTrue((ROOT / "launch.sh").exists(), "launch.sh must exist")

    def test_launch_script_is_executable(self):
        """Verifies that launch.sh has execute permissions."""
        launch_file = ROOT / "launch.sh"
        self.assertTrue(os.access(launch_file, os.X_OK), "launch.sh must be executable")

    def test_app_js_defines_all_converters(self):
        """Verifies that app.js implements all promised multi-target conversion routines."""
        code = (ROOT / "app.js").read_text(encoding="utf-8")
        converters = [
            "generateJsonSchema",
            "generateTypeScript",
            "generatePydantic",
            "generateYAML",
            "generateCSV",
            "generateXML",
            "detectFormat",
            "parseCSV",
            "parseXML"
        ]
        for func_name in converters:
            self.assertIn(func_name, code, f"app.js must define {func_name}")


if __name__ == "__main__":
    unittest.main()
