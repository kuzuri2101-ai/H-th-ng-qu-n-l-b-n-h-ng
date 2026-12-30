"""Create the contact sheet and PDF from PowerPoint's PNG slide exports."""
from __future__ import annotations

import copy
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

from PIL import Image, ImageDraw, ImageFont

A = "http://schemas.openxmlformats.org/drawingml/2006/main"
P = "http://schemas.openxmlformats.org/presentationml/2006/main"
SLIDE_W_EMU = 12_192_000
PX_W = 1920
EMU_PER_PX = SLIDE_W_EMU / PX_W


def rgb(hex_color: str) -> tuple[int, int, int]:
    return tuple(int(hex_color[i : i + 2], 16) for i in (0, 2, 4))


def font_for(size_pt: float, bold: bool) -> ImageFont.FreeTypeFont:
    path = Path(r"C:\Windows\Fonts") / ("arialbd.ttf" if bold else "arial.ttf")
    return ImageFont.truetype(str(path), max(8, round(size_pt * 2)))


def shape_text(shape: ET.Element) -> tuple[str, ET.Element | None]:
    paragraphs = shape.findall(".//a:p", {"a": A})
    chunks: list[str] = []
    first_run = None
    for paragraph in paragraphs:
        if chunks:
            chunks.append("\n")
        for child in paragraph:
            if child.tag == f"{{{A}}}br":
                chunks.append("\n")
            elif child.tag == f"{{{A}}}r":
                if first_run is None:
                    first_run = child
                text = child.find(f"{{{A}}}t")
                if text is not None and text.text:
                    chunks.append(text.text)
    return "".join(chunks), first_run


def shape_bounds(shape: ET.Element, ns: dict[str, str]) -> tuple[int, int, int, int] | None:
    xfrm = shape.find("p:spPr/a:xfrm", ns)
    if xfrm is None:
        return None
    off, ext = xfrm.find("a:off", ns), xfrm.find("a:ext", ns)
    if off is None or ext is None:
        return None
    return tuple(round(int(v) / EMU_PER_PX) for v in (off.get("x", "0"), off.get("y", "0"), ext.get("cx", "0"), ext.get("cy", "0")))


def fill_color(shape: ET.Element, ns: dict[str, str]) -> tuple[int, int, int] | None:
    node = shape.find("p:spPr/a:solidFill/a:srgbClr", ns)
    return rgb(node.get("val")) if node is not None else None


def background_under_text(root: ET.Element, shapes: list[ET.Element], index: int, box: tuple[int, int, int, int], ns: dict[str, str]) -> tuple[int, int, int]:
    x, y, w, h = box
    candidates = []
    for shape in shapes[:index]:
        bounds, color = shape_bounds(shape, ns), fill_color(shape, ns)
        if bounds is None or color is None:
            continue
        sx, sy, sw, sh = bounds
        if sx <= x and sy <= y and sx + sw >= x + w and sy + sh >= y + h:
            candidates.append((sw * sh, color))
    if candidates:
        return min(candidates, key=lambda item: item[0])[1]
    bg = root.find(".//p:bg/p:bgPr/a:solidFill/a:srgbClr", ns)
    if bg is not None:
        return rgb(bg.get("val"))
    return rgb("F8F6F2")


def patch_multiline_text(deck: Path, preview_dir: Path) -> None:
    ns = {"a": A, "p": P}
    with zipfile.ZipFile(deck) as package:
        slide_names = sorted(
            (n for n in package.namelist() if n.startswith("ppt/slides/slide") and n.endswith(".xml")),
            key=lambda n: int(n.rsplit("slide", 1)[1].split(".", 1)[0]),
        )
        for index, slide_name in enumerate(slide_names, 1):
            root = ET.fromstring(package.read(slide_name))
            image_path = preview_dir / f"Slide {index}.PNG"
            image = Image.open(image_path).convert("RGB")
            draw = ImageDraw.Draw(image)
            shapes = root.findall(".//p:sp", ns)
            for shape_index, shape in enumerate(shapes):
                if not shape.findall(".//a:br", ns):
                    continue
                text, run = shape_text(shape)
                if not text or run is None:
                    continue
                bounds = shape_bounds(shape, ns)
                if bounds is None:
                    continue
                x, y, w, h = bounds
                fill = background_under_text(root, shapes, shape_index, bounds, ns)
                draw.rectangle((max(0, x - 2), max(0, y - 2), min(image.width, x + w + 3), min(image.height, y + h + 14)), fill=fill)

                rpr = run.find("a:rPr", ns)
                size_pt = int(rpr.get("sz", "1100")) / 100 if rpr is not None else 11
                bold = rpr is not None and rpr.get("b") == "1"
                color_node = rpr.find("a:solidFill/a:srgbClr", ns) if rpr is not None else None
                color = rgb(color_node.get("val", "18181B")) if color_node is not None else (24, 24, 27)
                font = font_for(size_pt, bold)

                paragraph = shape.find(".//a:p", ns)
                align = paragraph.find("a:pPr", ns) if paragraph is not None else None
                align_value = align.get("algn", "l") if align is not None else "l"
                anchor = shape.find("p:txBody/a:bodyPr", ns)
                top_y = y
                if anchor is not None and anchor.get("anchor") == "ctr":
                    box = draw.multiline_textbbox((0, 0), text, font=font, spacing=3)
                    top_y += max(0, (h - (box[3] - box[1])) // 2)
                if align_value == "ctr":
                    draw.multiline_text((x + w / 2, top_y), text, font=font, fill=color, spacing=3, align="center", anchor="ma")
                elif align_value == "r":
                    draw.multiline_text((x + w, top_y), text, font=font, fill=color, spacing=3, align="right", anchor="ra")
                else:
                    draw.multiline_text((x, top_y), text, font=font, fill=color, spacing=3, align="left", anchor="la")
            image.save(image_path)


def make_montage(preview_dir: Path, output: Path) -> None:
    files = sorted(preview_dir.glob("Slide *.PNG"), key=lambda p: int(p.stem.split()[-1]))
    if len(files) != 4:
        raise ValueError(f"Expected 4 rendered slides; found {len(files)}")
    sheet = Image.new("RGB", (1600, 900), "#e7e3dc")
    for i, path in enumerate(files):
        im = Image.open(path).convert("RGB").resize((800, 450), Image.Resampling.LANCZOS)
        sheet.paste(im, ((i % 2) * 800, (i // 2) * 450))
    sheet.save(output)


def make_pdf(preview_dir: Path, output: Path) -> None:
    files = sorted(preview_dir.glob("Slide *.PNG"), key=lambda p: int(p.stem.split()[-1]))
    pages = [Image.open(p).convert("RGB") for p in files]
    if len(pages) != 4:
        raise ValueError(f"Expected 4 rendered slides; found {len(pages)}")
    pages[0].save(output, "PDF", resolution=144.0, save_all=True, append_images=pages[1:])


def main() -> None:
    root = Path(sys.argv[1]).resolve()
    deck = Path(sys.argv[2]).resolve()
    preview = root / "Slide_Preview"
    if (len(sys.argv) > 3 and sys.argv[3] == "--patch") or not any(preview.glob("Slide *.PNG")):
        patch_multiline_text(deck, preview)
    make_montage(preview, root / "All_Slides_Preview.png")
    make_pdf(preview, root / "Final_Presentation.pdf")


if __name__ == "__main__":
    main()
