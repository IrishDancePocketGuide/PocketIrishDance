"""Builds school-list.js (the school picker's list) from supabase/school-list.sql.

Only the school's name, town or region, country and organization are copied. Teacher names
and school emails stay in the database, for the app team only.
Run again after changing school-list.sql:  python3 scripts/build-school-list.py
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sql = open(os.path.join(ROOT, "supabase", "school-list.sql"), encoding="utf-8").read()

def values(block):
    """Parse a SQL values list into tuples of str/None."""
    rows, row, i, n = [], None, 0, len(block)
    while i < n:
        c = block[i]
        if c == "(" and row is None: row = []; i += 1; continue
        if c == ")" and row is not None: rows.append(row); row = None; i += 1; continue
        if row is not None and c == "'":
            j, s = i + 1, []
            while True:
                if block[j] == "'" and j + 1 < n and block[j + 1] == "'": s.append("'"); j += 2; continue
                if block[j] == "'": break
                s.append(block[j]); j += 1
            row.append("".join(s)); i = j + 1; continue
        if row is not None and block.startswith("null", i): row.append(None); i += 4; continue
        i += 1
    return rows

out, seen = [], set()
pat = re.compile(r"select v\.name.*?'(\w+)', '[^']*'\s*from \(values(.*?)\n\) as v", re.S)
for org, block in pat.findall(sql):
    for name, town, country, *_ in values(block):
        key = (name.strip().lower(), town.strip().lower())
        if key in seen: continue
        seen.add(key)
        out.append([name.strip(), town.strip(), country.strip(), org])

out.sort(key=lambda r: (r[0].lower(), r[1].lower()))
js = ("// Made by scripts/build-school-list.py from supabase/school-list.sql. Don't edit by hand.\n"
      "// [name, town or region, country, organization]. Names and places only.\n"
      "window.PID_SCHOOL_LIST = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")).replace("],[", "],\n[") + ";\n")
open(os.path.join(ROOT, "school-list.js"), "w", encoding="utf-8").write(js)
print(len(out), "schools")
