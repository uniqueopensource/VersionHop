"""Create an offline source distribution."""
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
def build(*args):
    subprocess.run(["node", "tools/build.cjs", *args], cwd=root, check=True)

build()
items = ["README.md", "RULES.md", "LICENSE", "package.json", "dist/index.html", "vercel.json", ".gitignore"]
for folder in ["src", "assets", "bin", "tests", "tools", "docs"]:
    items += [path.relative_to(root).as_posix() for path in sorted((root / folder).glob("*"))
              if path.is_file() and not path.name.startswith(".") and path.suffix in
              {".cjs", ".js", ".html", ".css", ".woff", ".txt", ".py", ".jpg", ".mp4", ".vtt"}]
with ZipFile(root / "dist/VersionHop.zip", "w", compression=ZIP_DEFLATED) as archive:
    for item in items:
        archive.write(root / item, "VersionHop/" + item)
print("The site and source bundle are in dist/")

