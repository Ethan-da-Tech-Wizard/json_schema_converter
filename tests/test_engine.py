# ==============================================================================
# Program: test_engine.py
# Programmer: Ethan-da-Tech-Wizard
# Last Modified: November 21, 2026
# Purpose: Unit tests for SchemaEngine inference functionality.
#          Tests basic property inference, JSON schema structure compliance,
#          and strict mode required field enforcement.
# ==============================================================================

import unittest
from core.engine import SchemaEngine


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


# Backwards compatibility with pytest function runners
def test_basic_inference():
    TestSchemaEngine().test_basic_inference()


def test_strict_mode():
    TestSchemaEngine().test_strict_mode()


if __name__ == "__main__":
    unittest.main()
