"""Verify Stage 1 artifacts; this is not a test of a future application/importer."""
from __future__ import annotations

import csv
import gzip
import hashlib
import io
import json
import re
from pathlib import Path

from openpyxl import load_workbook
from openpyxl.utils.datetime import CALENDAR_MAC_1904

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs" / "phase2"
FIXTURES = ROOT / "tests" / "fixtures" / "phase2"
checks = []


def require(condition, description):
    if not condition:
        raise AssertionError(description)
    checks.append(description)


def read_csv(name):
    with (FIXTURES / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, strict=True))


def main():
    profile = json.loads((DOCS / "baseline-profile.json").read_text(encoding="utf-8"))
    for item in profile["files"]:
        raw = (ROOT / item["file"]).read_bytes()
        require(hashlib.sha256(raw).hexdigest() == item["sha256"], f'Source unchanged: {item["file"]}')
        content = gzip.decompress(raw) if item["file"].endswith(".gz") else raw
        require(hashlib.sha256(content).hexdigest() == item["decoded_sha256"], f'Decoded content unchanged: {item["file"]}')
        reader = csv.reader(io.StringIO(content.decode("utf-8-sig")), strict=True)
        next(reader)
        require(sum(1 for _ in reader) == item["rows"], f'Profile row count reconciles: {item["file"]}')

    params = json.loads((ROOT / "contracts/phase2/parameters.json").read_text(encoding="utf-8"))
    ids = [p["id"] for p in params["parameters"]]
    require(len(ids) == len(set(ids)) == 10, "Ten unique canonical parameters")
    owners = {}
    for p in params["parameters"]:
        for alias in p["aliases"]:
            normalized = alias.strip().casefold()
            require(normalized not in owners or owners[normalized] == p["id"], f'Unambiguous parameter alias: {alias}')
            owners[normalized] = p["id"]
    metadata = {h.casefold() for aliases in params["identityAliases"].values() for h in aliases}
    metadata.update({"date", "year", "month", "dayofyear"})
    for item in profile["files"]:
        unmapped = [h for h in item["columns"] if h.strip().casefold() not in owners and h.strip().casefold() not in metadata]
        require(not unmapped, f'All supplied headers have mappings or metadata treatment: {item["file"]} {unmapped}')

    manifest = json.loads((FIXTURES / "manifest.json").read_text(encoding="utf-8"))
    require(manifest["synthetic"] is True and len(manifest["cases"]) == 20, "Twenty explicitly synthetic fixture cases")
    for case in manifest["cases"]:
        file = FIXTURES / case["file"]
        require(hashlib.sha256(file.read_bytes()).hexdigest() == case["sha256"], f'Fixture hash valid: {file.name}')
        if file.suffix == ".csv" and file.name != "malformed.csv":
            require(len(read_csv(file.name)) == case["sourceRows"], f'Fixture row count valid: {file.name}')
    require(gzip.decompress((FIXTURES / "valid_wide.csv.gz").read_bytes()) == (FIXTURES / "valid_wide.csv").read_bytes(), "Synthetic CSV and gzip content identical")
    try:
        gzip.decompress((FIXTURES / "truncated.csv.gz").read_bytes())
    except (EOFError, OSError):
        checks.append("Truncated gzip really fails integrity validation")
    else:
        raise AssertionError("Truncated gzip must fail")
    try:
        read_csv("malformed.csv")
    except csv.Error:
        checks.append("Malformed CSV really fails strict parsing")
    else:
        raise AssertionError("Malformed CSV must fail")

    valid = read_csv("valid_wide.csv")
    require(valid[0]["SiteID"] == "001", "CSV leading-zero identifier retained")
    require(len({r["SiteID"] for r in valid}) == 2, "Valid wide fixture contains two sites")
    require(sum(bool(r[k]) for r in valid for k in ("Temperature, water (deg C)", "pH (standard units)")) == 6, "Valid wide fixture contains six populated results")
    require([r["Nitrate, dissolved (mg/L as N)"] for r in read_csv("qualifiers.csv")] == ["<0.02", "ND", ">50"], "Qualifier examples retain all original meanings")
    require(read_csv("duplicate_rows.csv")[0] == read_csv("duplicate_rows.csv")[1], "Duplicate fixture contains exact duplicates")
    require(read_csv("revised_wide.csv")[0]["pH (standard units)"] != valid[0]["pH (standard units)"], "Revised fixture changes the intended measurement")
    require({r["Provenance"] for r in read_csv("provenance.csv")} == {"measured", "imputed", "unknown"}, "Provenance fixture exercises three states")

    wb = load_workbook(FIXTURES / "valid_workbook.xlsx", read_only=True, data_only=False)
    require(wb.sheetnames == ["History", "Locations"], "Workbook has selectable history and locations sheets")
    require(wb["History"]["B2"].value == "001" and wb["History"].max_row == 4, "Workbook preserves string site ID and three history rows")
    wb.close()
    wb = load_workbook(FIXTURES / "excel_formula_and_id.xlsx", read_only=True, data_only=False)
    require(wb.active["C2"].data_type == "f", "Mapped formula fixture actually contains a formula")
    require(wb.active["B2"].value == 1 and wb.active["B2"].number_format == "000", "Numeric/formatted identifier ambiguity exists")
    wb.close()
    wb = load_workbook(FIXTURES / "excel_1904_dates.xlsx", read_only=True)
    require(wb.epoch == CALENDAR_MAC_1904 and wb.active["A2"].value.date().isoformat() == "2026-01-15", "1904 workbook epoch resolves to expected calendar date")
    wb.close()

    for doc in [*DOCS.glob("*.md"), FIXTURES / "README.md"]:
        for target in re.findall(r"\]\(([^)]+)\)", doc.read_text(encoding="utf-8")):
            if target.startswith(("https://", "http://", "#")):
                continue
            require((doc.parent / target.split("#")[0]).exists(), f'Local document link exists: {doc.name} -> {target}')
    for script in (ROOT / "tools/phase2").glob("*.py"):
        compile(script.read_text(encoding="utf-8"), str(script), "exec")
        checks.append(f"Python syntax valid: {script.name}")
    report = {
        "stage": 1, "status": "passed", "checkCount": len(checks), "checks": checks,
        "limitations": ["No application importer, browser persistence, cloud synchronization, or device performance is tested by these checks.", "Fixture workbooks were structurally inspected with openpyxl; no visual presentation quality is claimed.", "Physical cross-device verification remains a later-stage release gate."],
    }
    (DOCS / "stage-1-verification.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"PASS: {len(checks)} Stage 1 artifact checks; source hashes preserved; 20 fixture files verified.")


if __name__ == "__main__":
    main()
