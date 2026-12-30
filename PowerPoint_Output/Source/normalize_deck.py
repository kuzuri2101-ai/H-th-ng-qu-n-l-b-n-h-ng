"""Normalize native line breaks and restore their intended textbox heights."""
from __future__ import annotations

import copy
import os
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

A = "http://schemas.openxmlformats.org/drawingml/2006/main"
P = "http://schemas.openxmlformats.org/presentationml/2006/main"
EMU_PER_POINT = 12_700

# Text is used as a key so the intended editable textbox heights stay explicit.
HEIGHTS_PT = {
    "Quản lý bán hàng\nnhà hàng Jollibee": 122,
    "Từ gọi món đến doanh thu\ntrong một luồng vận hành số.": 62,
    "Một quy trình.\nMột nguồn dữ liệu.": 62,
    "Bàn • thực đơn • gọi món\nHóa đơn • thanh toán": 47,
    "Xem bàn & menu\nGọi món": 43,
    "Ghi nhận đơn\nGán bàn / chuông": 43,
    "Rà hóa đơn\nXác nhận thu": 43,
    "Báo cáo\nQuản lý menu": 43,
    "Đăng ký • đăng nhập\nPhân quyền 4 vai trò": 48,
    "Xem bàn, thực đơn\nGọi món • ghi chú\nĐiều phối • xác nhận": 48,
    "Kiểm tra hóa đơn\nThu một / hai hình thức\nGhi nhận khoản bổ sung": 48,
    "Thực đơn • sơ đồ bàn\nNhân viên • doanh thu": 48,
    "Thu ngân xác nhận;\nngân hàng không kết nối trực tiếp.": 50,
    "Ghi nhận tiền mặt + QR\nhoặc thanh toán bổ sung": 44,
    "Quản lý kho • cổng QR ngân hàng\nNhiều chi nhánh • giao hàng bên thứ ba": 34,
    "Khách hàng • Phục vụ\nThu ngân • Quản lý": 42,
    "Tài khoản • Bàn & thực đơn\nGọi món • Hóa đơn & báo cáo": 42,
    "Lưu trạng thái, đơn gọi món\nvà bản ghi thanh toán": 42,
    "Người dùng\n& vai trò": 49,
    "Bàn ăn\n& thực đơn": 49,
    "Gọi món\n& điều phối": 49,
    "Hóa đơn\n& thanh toán": 49,
    "Báo cáo\ndoanh thu": 49,
}


def text_for(shape: ET.Element) -> str:
    pieces: list[str] = []
    for para in shape.findall(f".//{{{A}}}p"):
        if pieces:
            pieces.append("\n")
        for child in para:
            if child.tag == f"{{{A}}}br":
                pieces.append("\n")
            elif child.tag == f"{{{A}}}r":
                t = child.find(f"{{{A}}}t")
                if t is not None and t.text:
                    pieces.append(t.text)
    return "".join(pieces)


def normalize(deck: Path) -> int:
    tmp = deck.with_name(deck.stem + ".normalized.pptx")
    ns = {"a": A, "p": P}
    changed = 0
    with zipfile.ZipFile(deck, "r") as source, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as target:
        for info in source.infolist():
            data = source.read(info.filename)
            if info.filename.startswith("ppt/slides/slide") and info.filename.endswith(".xml"):
                root = ET.fromstring(data)
                for shape in root.findall(".//p:sp", ns):
                    # Convert a literal backslash+n into true DrawingML line breaks.
                    for para in shape.findall(".//a:p", ns):
                        idx = 0
                        while idx < len(para):
                            run = para[idx]
                            if run.tag != f"{{{A}}}r":
                                idx += 1
                                continue
                            t = run.find(f"{{{A}}}t")
                            if t is None or not t.text or r"\n" not in t.text:
                                idx += 1
                                continue
                            parts = t.text.split(r"\n")
                            t.text = parts[0]
                            inserted = 0
                            for part in parts[1:]:
                                br = ET.Element(f"{{{A}}}br")
                                rpr = run.find(f"{{{A}}}rPr")
                                if rpr is not None:
                                    br.append(copy.deepcopy(rpr))
                                para.insert(idx + 1 + inserted, br)
                                inserted += 1
                                new_run = copy.deepcopy(run)
                                new_run.find(f"{{{A}}}t").text = part
                                para.insert(idx + 1 + inserted, new_run)
                                inserted += 1
                            idx += inserted + 1
                    text = text_for(shape)
                    if text in HEIGHTS_PT:
                        ext = shape.find("p:spPr/a:xfrm/a:ext", ns)
                        if ext is not None:
                            ext.set("cy", str(HEIGHTS_PT[text] * EMU_PER_POINT))
                            changed += 1
                    # Keep the scope card behind its two-line out-of-scope note.
                    fill = shape.find("p:spPr/a:solidFill/a:srgbClr", ns)
                    xfrm = shape.find("p:spPr/a:xfrm", ns)
                    if fill is not None and fill.get("val") == "191A1F" and xfrm is not None:
                        off = xfrm.find("a:off", ns)
                        ext = xfrm.find("a:ext", ns)
                        if off is not None and ext is not None:
                            expected = (494 * EMU_PER_POINT, 163 * EMU_PER_POINT, 418 * EMU_PER_POINT)
                            actual = (int(off.get("x", "0")), int(off.get("y", "0")), int(ext.get("cx", "0")))
                            if actual == expected:
                                ext.set("cy", str(276 * EMU_PER_POINT))
                                changed += 1
                data = ET.tostring(root, encoding="utf-8", xml_declaration=True)
            target.writestr(info, data)
    with zipfile.ZipFile(tmp) as package:
        if package.testzip() is not None:
            raise RuntimeError("The normalized PowerPoint package failed its ZIP integrity check.")
        slide_xml = [n for n in package.namelist() if n.startswith("ppt/slides/slide") and n.endswith(".xml")]
        if len(slide_xml) != 4:
            raise RuntimeError(f"Expected 4 slide files, found {len(slide_xml)}")
    os.replace(tmp, deck)
    return changed


if __name__ == "__main__":
    path = Path(sys.argv[1]).resolve()
    print(f"Normalized text frames: {normalize(path)}")
