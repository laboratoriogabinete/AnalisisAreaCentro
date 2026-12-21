"""Regenera ../index.html a partir de los archivos de src/.
Uso (desde la raíz del repo):  python3 src/build.py
No requiere librerías externas."""
from pathlib import Path
S = Path(__file__).parent
t = (S / "template.html").read_text(encoding="utf-8")
head = t[: t.index("<script>")]
js = (
    "const DATA=" + (S / "data/data.json").read_text(encoding="utf-8") + ";\n"
    "const MAPDATA=" + (S / "data/mapdata.json").read_text(encoding="utf-8") + ";\n"
    + (S / "app.js").read_text(encoding="utf-8") + "\n"
    + (S / "map.js").read_text(encoding="utf-8")
)
(S.parent / "index.html").write_text(head + "<script>\n" + js + "</script>\n</body>\n</html>\n", encoding="utf-8")
print("index.html generado")
