import hashlib
import json
import shutil
from pathlib import Path

root = Path(__file__).resolve().parents[1]
site = root / "public"
site.mkdir(exist_ok=True)
posts = json.loads((root / "photos.json").read_text())
if not posts:
    raise ValueError("No approved photos")
paths = {path for post in posts for path in post["images"]}
for path in paths:
    target = site / path
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(root / path, target)
selection = json.loads((root / "scripts/selection.json").read_text())
data = {"posts": posts}
for key in ("cover", "detail", "portrait"):
    path = selection[key]
    data[key] = path if path in paths else posts[0]["images"][0]
payload = json.dumps(data, ensure_ascii=False).replace("<", r"\u003c")

assets = {}
for name in ["main.js", "style.css"]:
    source = root / name
    version = hashlib.sha256(source.read_bytes()).hexdigest()[:12]
    assets[name] = f"{source.stem}.{version}{source.suffix}"
    shutil.copyfile(source, site / assets[name])
for source in root.glob("*.html"):
    html = source.read_text().replace("<!-- JOURNAL -->", f'<script id="journal" type="application/json">{payload}</script>')
    for name, versioned in assets.items():
        html = html.replace(f'"{name}"', f'"{versioned}"')
    (site / source.name).write_text(html)
shutil.copyfile(root / "photos.json", site / "photos.json")
(site / ".nojekyll").touch()
