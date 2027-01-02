"""把应用的 SVG 图标打包成 Windows 快捷方式使用的多尺寸 ICO。"""
from base64 import b64decode, b64encode
import os
from pathlib import Path
import shutil
import struct

from playwright.sync_api import sync_playwright


asset = Path(__file__).resolve().parents[1] / "assets" / "qingyu.svg"
sizes = (16, 24, 32, 48, 64, 128, 256)


def render_icons():
    # 用浏览器逐个尺寸渲染原始矢量路径，沿用项目浏览器测试的运行环境。
    svg = "data:image/svg+xml;base64," + b64encode(asset.read_bytes()).decode()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH") or shutil.which("chromium"))
        page = browser.new_page(offline=True)
        data = page.evaluate("""async ([svg, sizes]) => {
            const logo = new Image();
            logo.src = svg;
            await logo.decode();
            return sizes.map(size => {
                const canvas = document.createElement("canvas");
                canvas.width = canvas.height = size;
                canvas.getContext("2d").drawImage(logo, 0, 0, size, size);
                return canvas.toDataURL("image/png").split(",")[1];
            });
        }""", [svg, sizes])
        browser.close()
    return [b64decode(item) for item in data]


def build_ico():
    images = render_icons()
    directory = bytearray(struct.pack("<HHH", 0, 1, len(images)))
    offset = len(directory) + 16 * len(images)
    for size, image in zip(sizes, images, strict=True):
        if not image.startswith(b"\x89PNG\r\n\x1a\n") or struct.unpack_from(">II", image, 16) != (size, size):
            raise ValueError(f"图标尺寸不符 {size}")
        # ICO 目录用 0 代表 256 像素。
        edge = size % 256
        directory += struct.pack("<BBBBHHII", edge, edge, 0, 0, 1, 32, len(image), offset)
        offset += len(image)
    asset.with_suffix(".ico").write_bytes(directory + b"".join(images))


if __name__ == "__main__":
    build_ico()
