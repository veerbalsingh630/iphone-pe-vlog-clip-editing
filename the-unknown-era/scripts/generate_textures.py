"""Film-grain textures (tileable 512x512 PNGs) used by the FilmGrain overlay."""
import os
import numpy as np
from PIL import Image, ImageFilter

out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "textures")
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(11)
for i in range(6):
    g = rng.normal(128, 46, (960, 540)).clip(0, 255).astype(np.uint8)
    img = Image.fromarray(g, "L").filter(ImageFilter.GaussianBlur(0.6))
    img.save(os.path.join(out, f"grain-{i}.png"), optimize=True)
print("ok")
