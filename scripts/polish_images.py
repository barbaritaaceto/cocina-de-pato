from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
SIZE = (1200, 936)


IMAGES = {
    "pan-molde.jpeg": ("store-pan-molde.jpeg", (20, 70, 1260, 810)),
    "budin-marmolado.jpeg": ("store-budin-marmolado.jpeg", (0, 80, 760, 720)),
    "alfajores.jpeg": ("store-alfajores.jpeg", (0, 150, 930, 980)),
    "budines.jpeg": ("store-budines.jpeg", (0, 120, 1280, 840)),
    "chipacitos.jpeg": ("store-chipacitos.jpeg", (0, 230, 720, 1040)),
    "combo.jpeg": ("store-combo.jpeg", (70, 320, 860, 1040)),
    "palmeritas.jpeg": ("store-palmeritas.jpeg", (90, 70, 1200, 850)),
    "lemon-pie.jpeg": ("store-lemon-pie.jpeg", (40, 90, 1030, 700)),
}


def rounded_mask(size, radius):
    mask = Image.new("L", size, 0)
    corner = Image.new("L", (radius * 2, radius * 2), 0)
    corner_draw = Image.new("L", (radius * 2, radius * 2), 255)
    corner_draw = corner_draw.filter(ImageFilter.GaussianBlur(radius / 7))
    mask.paste(255, (radius, 0, size[0] - radius, size[1]))
    mask.paste(255, (0, radius, size[0], size[1] - radius))
    mask.paste(corner_draw.crop((0, 0, radius, radius)), (0, 0))
    mask.paste(corner_draw.crop((radius, 0, radius * 2, radius)), (size[0] - radius, 0))
    mask.paste(corner_draw.crop((0, radius, radius, radius * 2)), (0, size[1] - radius))
    mask.paste(corner_draw.crop((radius, radius, radius * 2, radius * 2)), (size[0] - radius, size[1] - radius))
    return mask


def polish(source_name, target_name, crop_box):
    source = Image.open(ASSETS / source_name).convert("RGB")
    focus = source.crop(crop_box)

    background = ImageOps.fit(focus, SIZE, method=Image.Resampling.LANCZOS)
    background = background.filter(ImageFilter.GaussianBlur(36))
    background = ImageEnhance.Color(background).enhance(0.72)
    background = ImageEnhance.Brightness(background).enhance(1.08)

    warm = Image.new("RGB", SIZE, "#fff4e1")
    background = Image.blend(background, warm, 0.34)

    foreground = ImageOps.fit(focus, (1080, 780), method=Image.Resampling.LANCZOS)
    foreground = ImageEnhance.Color(foreground).enhance(1.08)
    foreground = ImageEnhance.Contrast(foreground).enhance(1.08)
    foreground = ImageEnhance.Sharpness(foreground).enhance(1.18)

    shadow = Image.new("RGBA", SIZE, (0, 0, 0, 0))
    shadow_mask = rounded_mask(foreground.size, 24).filter(ImageFilter.GaussianBlur(24))
    shadow.paste((68, 35, 16, 95), (72, 96), shadow_mask)

    canvas = background.convert("RGBA")
    canvas.alpha_composite(shadow)
    mask = rounded_mask(foreground.size, 24)
    canvas.paste(foreground, (60, 72), mask)

    canvas.convert("RGB").save(ASSETS / target_name, "JPEG", quality=92, optimize=True)


def main():
    for source_name, (target_name, crop_box) in IMAGES.items():
        polish(source_name, target_name, crop_box)


if __name__ == "__main__":
    main()
