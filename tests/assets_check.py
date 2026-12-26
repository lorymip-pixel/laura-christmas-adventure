from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

for name in ("workshop", "village", "forest", "mountain"):
    path = ASSETS / f"{name}.png"
    assert path.exists(), f"Missing background: {path}"
    image = Image.open(path)
    assert image.size == (640, 400), f"Unexpected size for {name}: {image.size}"
    assert image.mode in ("RGB", "RGBA"), f"Unexpected mode for {name}: {image.mode}"

for name in ("elf", "cat", "baker", "postman"):
    path = ASSETS / f"{name}.png"
    image = Image.open(path).convert("RGBA")
    assert image.size == (768, 72), f"Unexpected spritesheet size for {name}: {image.size}"
    for frame in range(12):
        bbox = image.crop((frame * 64, 0, (frame + 1) * 64, 72)).getchannel("A").getbbox()
        assert bbox is not None, f"Empty frame {frame} in {name}"
        assert bbox[0] >= 0 and bbox[2] <= 64 and bbox[1] >= 0 and bbox[3] <= 72

santa = Image.open(ASSETS / "santa.png").convert("RGBA")
assert santa.size == (64, 72), f"Unexpected Santa sprite size: {santa.size}"
assert santa.getchannel("A").getbbox() is not None
print("PASS: 4 map backgrounds and 5 character assets verified")
