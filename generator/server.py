#!/usr/bin/env python3
"""Local Persona app and parameter-to-VRM generation adapter.
Requires a separately installed Hamr + working headless Blender environment.
No cloud service, upload, arbitrary command, or public network listener.
"""
import json
import logging
import math
import os
from pathlib import Path
import re
import shutil
import signal
import struct
import subprocess
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parents[1]
HOST, PORT = "127.0.0.1", 8765
MAX_MODEL = 80 * 1024 * 1024
LOCK = threading.BoundedSemaphore(1)
LOG = logging.getLogger("persona.generator")
HAIR = {
    "long": ("long-straight", "long"), "bob": ("bob", "medium"),
    "short": ("pixie", "short"), "bun": ("bun", "medium"),
    "ponytail": ("ponytail", "long"), "braid": ("braided", "long"),
    "wavy": ("wavy", "long"), "hime": ("long-straight", "long"),
    "twin-tails": ("twin-tails", "long"), "messy": ("tousled", "short"),
    "side-part": ("straight", "medium"), "bald": ("pixie", "short"),
}
EYES = {"soft": "almond", "sharp": "cat-tilt", "round": "round", "relaxed": "droopy"}

def number(data, key, default, low=0, high=100):
    v = data.get(key, default)
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
        raise ValueError(f"{key} must be a finite number.")
    return max(low, min(high, v))

def color(data, key, default):
    v = data.get(key, default)
    if not isinstance(v, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", v):
        raise ValueError(f"{key} must be a hex colour.")
    return v

def option(data, key, mapping, default):
    v = data.get(key, default)
    if not isinstance(v, str) or v not in mapping:
        raise ValueError(f"Unknown {key}.")
    return mapping[v]

def build_spec(data):
    if not isinstance(data, dict):
        raise ValueError("An appearance object is required.")
    # Only appearance fields are used. Names, biography and links never enter the engine.
    height = number(data, "height", 165, 100, 250)
    build = number(data, "build", 50)
    physique = "slender" if build < 30 else "athletic" if build >= 70 else "average"
    hair_style, hair_length = option(data, "hairStyle", HAIR, "long")
    hair = color(data, "hair", "#39271f")
    jaw = number(data, "jawWidth", 50)
    eye_shape = option(data, "eyeStyle", EYES, "soft")
    outer = option(data, "outfit", {"casual":"tshirt", "formal":"jacket", "athletic":"tshirt", "adventure":"jacket"}, "casual")
    top = color(data, "top", "#445d57")
    bottom = color(data, "bottom", "#252d39")
    def garment(kind, colour):
        return {"name": kind, "type": kind, "primary_hex": colour,
                "accent_hex": colour, "trim_hex": "#d2c8ce"}
    return {
        "name": "PersonaAvatar", "version": "1.0",
        "body": {"height_cm": height, "build": physique,
                 "skin": {"base_hex": color(data, "skin", "#bd886e"), "undertone": "neutral"},
                 "proportions": {"shoulder_width": .30 + number(data,"shoulders",42)*.003,
                                 "bust": .45, "waist": .40, "hip_width": .50,
                                 "leg_length": .45 + number(data,"legLength",50)*.002}},
        "face": {"jaw": "round" if jaw < 35 else "square" if jaw > 70 else "V-shape",
                 "eyes": {"iris_hex": color(data,"eyes","#586c78"), "shape": eye_shape,
                          "size": .85 + number(data,"eyeSize",50)*.006},
                 "nose_size": "small" if number(data,"noseSize",50) < 70 else "medium",
                 "lip_fullness": number(data,"lipShape",50)/100},
        "hair": {"style": hair_style, "length": hair_length,
                 "volume": number(data,"hairVolume",55)/100,
                 "color": {"roots":hair,"mid":hair,"tips":hair}},
        "clothing": [garment(outer, top), garment("pants", bottom)],
        "export": {"format":"vrm1", "title":"Persona avatar", "author":"Persona"},
    }

def verify_model(path):
    if not path.is_file() or path.stat().st_size > MAX_MODEL or path.stat().st_size < 20:
        raise RuntimeError("Generator did not produce a usable VRM.")
    data = path.read_bytes()
    magic, version, length, chunk, kind = struct.unpack_from("<5I", data)
    if magic != 0x46546c67 or version != 2 or length != len(data) or kind != 0x4e4f534a or 20+chunk > length:
        raise RuntimeError("Generator produced an invalid GLB header.")
    obj = json.loads(data[20:20+chunk])
    if not obj.get("meshes") or not obj.get("skins") or "VRMC_vrm" not in obj.get("extensions", {}):
        raise RuntimeError("Output lacks rigged VRM 1.0 geometry.")
    for item in obj.get("buffers", []) + obj.get("images", []):
        if item.get("uri") and not item["uri"].lower().startswith("data:"):
            raise RuntimeError("Output contains external resources.")
    return data

def build(data):
    spec = build_spec(data)
    executable = shutil.which(os.environ.get("PERSONA_HAMR", "hamr"))
    if not executable:
        raise RuntimeError("Hamr is not installed. Follow the generator setup in README.md.")
    if not LOCK.acquire(blocking=False):
        raise RuntimeError("A model is already being generated.")
    try:
        with tempfile.TemporaryDirectory(prefix="persona-") as directory:
            root = Path(directory)
            input_file = root / "appearance.yaml"
            output = root / "out"
            output.mkdir()
            # JSON is a safe subset of YAML. User data is never interpolated into shell commands.
            input_file.write_text(json.dumps(spec, ensure_ascii=True), encoding="utf-8")
            cmd = [executable, "build", "--spec", str(input_file), "--out", str(output)]
            with (root/"build.log").open("wb") as log:
                proc = subprocess.Popen(cmd, stdout=log, stderr=subprocess.STDOUT,
                                        start_new_session=(os.name=="posix"))
                try:
                    code = proc.wait(timeout=900)
                except subprocess.TimeoutExpired:
                    if os.name == "posix":
                        os.killpg(proc.pid, signal.SIGKILL)
                    else:
                        proc.kill()
                    proc.wait()
                    raise RuntimeError("Generation timed out.")
            if code:
                with (root/"build.log").open("rb") as log:
                    log.seek(max(0,(root/"build.log").stat().st_size-6000))
                    LOG.error("Hamr failed (%s): %s", code, log.read().decode(errors="replace"))
                raise RuntimeError("Model generation failed. See the local service log.")
            files = sorted(output.rglob("*.vrm"))
            if len(files) != 1:
                raise RuntimeError("Expected one generated VRM file.")
            return verify_model(files[0])
    finally:
        LOCK.release()

STATIC = {"/":"index.html", "/index.html":"index.html", "/style.css":"style.css",
          "/src/model.js":"src/model.js", "/src/vector-renderer.js":"src/vector-renderer.js",
          "/src/app.js":"src/app.js", "/src/studio3d.mjs":"src/studio3d.mjs",
          "/src/layer-composer.js":"src/layer-composer.js", "/src/illustrated-template.js":"src/illustrated-template.js", "/assets/packs/core-anime/manifest.js":"assets/packs/core-anime/manifest.js"}
class Handler(BaseHTTPRequestHandler):
    def send_data(self, code, data, mime):
        self.send_response(code)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def json(self, code, value):
        self.send_data(code, json.dumps(value).encode(), "application/json")

    def trusted(self):
        return self.headers.get("Host") in (f"127.0.0.1:{PORT}", f"localhost:{PORT}")

    def do_GET(self):
        if not self.trusted():
            return self.json(403, {"error":"Local host required."})
        if self.path == "/api/avatar/health":
            return self.json(200, {"available":bool(shutil.which(os.environ.get("PERSONA_HAMR","hamr")))})
        relative = STATIC.get(self.path)
        if not relative:
            return self.json(404, {"error":"Not found."})
        file = ROOT/relative
        content_type = "text/html; charset=utf-8" if file.suffix == ".html" else "text/css; charset=utf-8" if file.suffix == ".css" else "text/javascript; charset=utf-8"
        return self.send_data(200, file.read_bytes(), content_type)

    def do_POST(self):
        origins = (f"http://127.0.0.1:{PORT}", f"http://localhost:{PORT}")
        if not self.trusted() or self.headers.get("Origin") not in origins:
            return self.json(403, {"error":"Same-origin local requests only."})
        if self.path != "/api/avatar/generate":
            return self.json(404, {"error":"Not found."})
        if self.headers.get("Content-Type","").split(";")[0] != "application/json":
            return self.json(415, {"error":"JSON required."})
        try:
            size = int(self.headers.get("Content-Length","0"))
            if size < 2 or size > 16000:
                raise ValueError("Invalid request length.")
            data = json.loads(self.rfile.read(size))
            model = build(data)
        except (ValueError, TypeError) as e:
            return self.json(400, {"error":str(e)})
        except Exception as e:
            LOG.exception("Generation failed")
            return self.json(503, {"error":str(e) if isinstance(e,RuntimeError) else "Generation failed. See the local service log."})
        return self.send_data(200, model, "model/gltf-binary")

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    print(f"Persona: http://{HOST}:{PORT}", flush=True)
    ThreadingHTTPServer((HOST,PORT), Handler).serve_forever()
