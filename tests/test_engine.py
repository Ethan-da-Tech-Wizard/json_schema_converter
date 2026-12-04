# ==============================================================================
# Program: test_engine.py
# Programmer: Ethan-da-Tech-Wizard
# Last Modified: November 21, 2026
# Purpose: Unit tests for SchemaEngine inference functionality.
#          Tests basic property inference, JSON schema structure compliance,
#          and strict mode required field enforcement.
# ==============================================================================

import os
import tempfile
import unittest
from core.engine import SchemaEngine

try:
    import xmltodict  # noqa: F401
    from core.parsers.xml_parser import XMLParser
    HAS_XMLTODICT = True
except ImportError:
    XMLParser = None
    HAS_XMLTODICT = False


class TestSchemaEngine(unittest.TestCase):
    """Verifies schema inference, property extraction, and strict constraints."""

    def test_basic_inference(self):
        """
        Verifies that the engine correctly infers JSON schema properties and types
        from basic dictionary input.
        """
        # Step 1: Initialize schema engine in standard mode
        engine = SchemaEngine()
        
        # Step 2: Feed sample data dictionary
        data = {"id": 1, "name": "Test"}
        engine.add_data(data)
        
        # Step 3: Retrieve and validate generated schema
        schema = engine.get_schema()
        self.assertEqual(schema['type'], 'object')
        self.assertIn('id', schema['properties'])
        self.assertIn('name', schema['properties'])

    def test_strict_mode(self):
        """
        Verifies that enabling strict mode properly marks all discovered properties
        in the schema as required.
        """
        # Step 1: Initialize schema engine with strict=True
        engine = SchemaEngine(strict=True)
        
        # Step 2: Feed test object
        data = {"id": 1}
        engine.add_data(data)
        
        # Step 3: Verify required property list
        schema = engine.get_schema()
        self.assertIn('id', schema['required'])

    def test_batch_data_inference(self):
        """
        Verifies that batch data ingestion accumulates properties across records.
        """
        engine = SchemaEngine()
        batch = [
            {"id": 101, "role": "admin"},
            {"id": 102, "role": "user", "active": True}
        ]
        engine.add_data(batch)
        schema = engine.get_schema()
        self.assertEqual(schema['type'], 'object')
        self.assertIn('id', schema['properties'])
        self.assertIn('role', schema['properties'])
        self.assertIn('active', schema['properties'])

    @unittest.skipUnless(HAS_XMLTODICT, "xmltodict is not installed")
    def test_xml_parser_normal_and_xxe_blocked(self):
        """
        Verifies that XMLParser parses valid XML documents normally and
        safely rejects XXE payloads with DOCTYPE/ENTITY declarations.
        """
        parser = XMLParser()

        # 1. Normal XML parsing should succeed
        sample_xml = os.path.join(
            os.path.dirname(__file__), "samples", "test.xml"
        )
        parsed = parser.parse(sample_xml)
        self.assertIsInstance(parsed, dict)
        self.assertIn("root", parsed)
        self.assertEqual(
            parsed["root"]["company"]["@name"], "TechCorp"
        )

        # 2. XXE payload with DTD/ENTITY declaration must be rejected
        xxe_payload = (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<!DOCTYPE foo [\n'
            '  <!ENTITY xxe SYSTEM "file:///etc/passwd">\n'
            ']>\n'
            '<root><secret>&xxe;</secret></root>\n'
        )
        with tempfile.NamedTemporaryFile(
            mode="w", suffix=".xml", encoding="utf-8", delete=False
        ) as tmp:
            tmp.write(xxe_payload)
            tmp_path = tmp.name

        try:
            with self.assertRaises(ValueError):
                parser.parse(tmp_path)
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)


# Backwards compatibility with pytest function runners
def test_basic_inference():
    TestSchemaEngine().test_basic_inference()


def test_strict_mode():
    TestSchemaEngine().test_strict_mode()


if __name__ == "__main__":
    unittest.main()
