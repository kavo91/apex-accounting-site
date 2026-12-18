"""Put the built Apex web app into the site's demo/ folder, answering from the recording."""
import json, re, shutil, sys
from pathlib import Path
dist, rec, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(dist, out)
for junk in ("sw.js", "manifest.webmanifest"):
    (out / junk).unlink(missing_ok=True)
def clean(text: str) -> str:
    text = text.replace("Mitch's", "the owner's").replace("Mitch", "the owner")
    return text.replace("TaxTank", "Ledger app")
for js in (out / "assets").glob("*.js"):
    js.write_text(clean(js.read_text()))
data = json.loads(rec.read_text())
data.pop("__writes", None)
data = {k: v for k, v in data.items() if v["status"] < 400 or k == "/api/transactions/property-details"}
(out / "demo-data.json").write_text(clean(json.dumps(data, separators=(",", ":"))))
shutil.copy(Path(__file__).with_name("demo-shim.js"), out / "demo-shim.js")
html = (out / "index.html").read_text()
html = html.replace('<link rel="manifest" href="./manifest.webmanifest" />\n', "")
html = html.replace("<title>Apex Accounting</title>", '<title>Apex Accounting · live demo</title>\n    <meta name="robots" content="noindex" />\n    <script src="./demo-shim.js"></script>')
(out / "index.html").write_text(html)
print("ok", len(data), "answers")
