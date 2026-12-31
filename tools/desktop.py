"""Build the local Windows bundle. No server or remote dependencies."""
from pathlib import Path
from subprocess import run
from zipfile import ZIP_DEFLATED, ZipFile
import re
import sys

root = Path(__file__).resolve().parents[1]
tools = root / "tools"
version = re.search(r"晴雨匣 v([0-9.]+)", (root / "index.html").read_text(encoding="utf-8"))[1]
folder = root / "output" / "desktop"
folder.mkdir(parents=True, exist_ok=True)
app = folder / "QingyuBox.html"
run(["node", str(tools / "bundle.cjs"), str(app)], check=True, cwd=root)
target = Path(sys.argv[1]) if len(sys.argv)>1 else root / "output" / f"晴雨匣-v{version}-Windows.zip"
with ZipFile(target, "w", compression=ZIP_DEFLATED) as out:
    out.write(app, app.name)
    out.write(root / "assets/qingyu.ico", "晴雨匣.ico")
    command = (tools / "start-windows.cmd").read_text(encoding="ascii")
    out.writestr("启动晴雨匣.cmd", command.replace("\n", "\r\n"))
    out.writestr("使用说明.txt", (tools / "desktop-guide.txt").read_text(encoding="utf-8").encode("utf-8-sig"))
    out.write(tools / "content-20261228.json", "晴雨匣-内容包-20261228.json")
    out.write(root / "assets/fluent/LICENSE.txt", "Fluent-Emoji-LICENSE.txt")
print(target)
