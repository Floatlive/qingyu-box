"""Build the two offline demo downloads from the same isolated HTML."""
from pathlib import Path
from subprocess import run
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
page = root / "demo" / "QingyuBox-Demo.html"
run(["node", "tools/bundle.cjs", "--demo", str(page)], check=True, cwd=root)
with ZipFile(page.with_suffix(".zip"), "w") as archive:
    entry = ZipInfo(page.name, (2026, 12, 28, 0, 0, 0))
    entry.create_system = 3
    entry.external_attr = 0o100644 << 16
    archive.writestr(entry, page.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
