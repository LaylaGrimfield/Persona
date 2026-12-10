import json
import struct
import tempfile
import unittest
from pathlib import Path
from generator.server import build_spec, verify_model

class GeneratorTests(unittest.TestCase):
    def test_parameter_mapping(self):
        data={"height":180,"hairStyle":"wavy","hair":"#aabbcc","eyes":"#2255ff",
              "outfit":"formal","top":"#998877","bottom":"#332244","name":"private",
              "bio":"private"}
        spec=build_spec(data)
        self.assertEqual(spec["body"]["height_cm"],180)
        self.assertEqual(spec["hair"]["style"],"wavy")
        self.assertEqual(spec["hair"]["color"]["roots"],"#aabbcc")
        self.assertEqual(spec["face"]["eyes"]["iris_hex"],"#2255ff")
        self.assertEqual([x["type"] for x in spec["clothing"]],["jacket","pants"])
        self.assertNotIn("private",json.dumps(spec))
        self.assertEqual(spec["export"]["format"],"vrm1")

    def test_invalid_input(self):
        for data in ({"hairStyle":"unknown"},{"hair":"url(x)"},{"height":float("inf")},[],{"outfit":[]},{"eyeSize":"large"}):
            with self.assertRaises(ValueError):
                build_spec(data)

    def test_bounds(self):
        spec=build_spec({"height":900,"eyeSize":900,"hairVolume":-50})
        self.assertEqual(spec["body"]["height_cm"],250)
        self.assertLessEqual(spec["face"]["eyes"]["size"],2)
        self.assertEqual(spec["hair"]["volume"],0)

    def test_model_header_and_required_sections(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"avatar.vrm"
            obj={"meshes":[{}],"skins":[{}],"extensions":{"VRMC_vrm":{}}}
            raw=json.dumps(obj).encode()
            raw+=b" "*((-len(raw))%4)
            p.write_bytes(struct.pack("<5I",0x46546c67,2,20+len(raw),len(raw),0x4e4f534a)+raw)
            self.assertEqual(verify_model(p),p.read_bytes())
            p.write_bytes(b"not a vrm")
            with self.assertRaises(RuntimeError):
                verify_model(p)

if __name__=="__main__":
    unittest.main()
