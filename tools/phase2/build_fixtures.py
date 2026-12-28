"""Generate small, wholly synthetic Stage 1 acceptance inputs, not production data.

Use bundled Python with openpyxl for workbook fixtures. Existing app data is never read.
"""
from __future__ import annotations

import csv
import gzip
import hashlib
import json
from datetime import datetime
from pathlib import Path

from openpyxl import Workbook
from openpyxl.utils.datetime import CALENDAR_MAC_1904

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "tests" / "fixtures" / "phase2"
CASES = []


def register(name, outcome, notes, rows=None, results=None):
    entry = {"file": name, "outcome": outcome, "expected": notes}
    if rows is not None:
        entry["sourceRows"] = rows
    if results is not None:
        entry["normalizedResults"] = results
    entry["sha256"] = hashlib.sha256((OUT / name).read_bytes()).hexdigest()
    CASES.append(entry)


def write_csv(name, headers, rows, outcome, notes, results=None):
    with (OUT / name).open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(headers)
        writer.writerows(rows)
    register(name, outcome, notes, len(rows), results)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    headers = ["Date", "SiteID", "Latitude", "Longitude", "Temperature, water (deg C)", "pH (standard units)", "Provenance"]
    rows = [["2026-01-15", "001", "40.1", "-105.1", "10.5", "7.20", "measured"],
            ["2026-01-16", "001", "40.1", "-105.1", "11", "7.3", "measured"],
            ["2026-01-15", "SYN-B", "40.2", "-105.2", "9", "7.1", "measured"]]
    write_csv("valid_wide.csv", headers, rows, "accept", "Two synthetic sites, six results; retain site 001 as text and all dates as date-only.", 6)
    (OUT / "valid_wide.csv.gz").write_bytes(gzip.compress((OUT / "valid_wide.csv").read_bytes(), mtime=0))
    register("valid_wide.csv.gz", "accept_or_exact_reimport", "Decoded hash equals valid_wide.csv; same mapping/project must default to no-op on second import.", 3, 6)
    write_csv("valid_raw_aliases.csv", ["ActivityStartDate", "MonitoringLocationIdentifier", "ActivityLocation/LatitudeMeasure", "ActivityLocation/LongitudeMeasure", "Oxygen, dissolved (mg/L)", "Orthophosphate, dissolved (mg/L as P)"], [["2026-01-15", "001", 40.1, -105.1, 8.2, 0.03]], "accept", "Two correctly mapped results; provenance defaults to unknown.", 2)
    write_csv("valid_clean_aliases.csv", ["activity_start_date", "monitoring_location_id", "latitude", "longitude", "orthophosphate_mg_l_as_p", "dissolved_oxygen_percent_sat"], [["2026-01-15", "001", 40.1, -105.1, 0.03, 95]], "accept", "Covers the actual processed-file orthophosphate alias, not only the cleaning script's phosphate alias.", 2)
    long = ["SiteID", "Date", "Parameter", "Value", "Unit", "Basis", "Provenance"]
    write_csv("mixed_units.csv", long, [["001", "2026-01-15", "temperature_c", 68, "degF", "", "measured"], ["001", "2026-01-15", "nitrate_mg_l_as_n", 250, "ug/L", "N", "measured"], ["001", "2026-01-15", "conductivity_us_cm", 0.5, "mS/cm", "", "measured"]], "accept_with_conversions", "Expected values 20 degC, 0.25 mg/L as N, and 500 uS/cm; retain originals.", 3)
    write_csv("incompatible_units.csv", long, [["001", "2026-01-15", "nitrate_mg_l_as_n", 10, "mg/L", "NO3", "measured"], ["001", "2026-01-15", "turbidity_ntu", 4, "FNU", "", "measured"]], "result_errors", "Do not automatically convert nitrate basis or treat FNU as NTU; two blocked results.", 0)
    write_csv("qualifiers.csv", ["Date", "SiteID", "Nitrate, dissolved (mg/L as N)", "pH (standard units)"], [["2026-01-15", "001", "<0.02", "7.20"], ["2026-01-16", "001", "ND", ""], ["2026-01-17", "001", ">50", ""]], "accept_with_qualifiers", "Four results; censored values remain null with limits 0.02 and 50; ND has no known limit; two missing cells.", 4)
    write_csv("provenance.csv", long, [["001", "2026-01-15", "ph", 7.2, "pH", "", "measured"], ["001", "2026-01-16", "ph", 7.3, "pH", "", "imputed"], ["001", "2026-01-17", "ph", 7.4, "pH", "", "unknown"]], "accept", "Measured-only history includes only the first result; all three start unreviewed.", 3)
    write_csv("duplicate_rows.csv", headers, [rows[0], rows[0]], "duplicate_decision", "Two identical candidates within a new file require skip or retain-as-replicate; skip yields two results, retain yields four.")
    revised = [list(r) for r in rows]
    revised[0][5] = "7.80"
    write_csv("revised_wide.csv", headers, revised, "merge_decision", "After valid_wide.csv, changed same-site/date results need explicit conflict/replicate resolution; do not overwrite existing results.")
    write_csv("locations.csv", ["SiteID", "Latitude", "Longitude", "Name"], [["001", 40.1, -105.1, "Synthetic well A"], ["SYN-C", "", "", "Unmapped synthetic site"], ["SYN-Z", 0, 0, "Synthetic origin coordinate"]], "accept_with_unmapped_site", "Three sites, including one without coordinates and one valid zero pair. No history results.", 0)
    write_csv("coordinate_conflicts.csv", headers, [rows[0], ["2026-01-16", "001", "40.9", "-105.9", 10, 7.2, "measured"]], "coordinate_decision", "Same site has two coordinate pairs; require explicit resolution and retain source versions.")
    write_csv("invalid_rows.csv", headers, [["2026-01-15", "", 40, -105, 10, 7, "unknown"], ["2026-02-30", "001", 40, -105, 10, 7, "unknown"], ["2026-01-15", "SYN-X", 91, -105, 10, 7, "unknown"], ["2026-01-15", "SYN-Y", 40, -105, "not-a-number", 7, "unknown"]], "preview_errors", "Blank ID and invalid date block rows; out-of-range coordinates require correction or explicit unmapped-site resolution; nonnumeric temperature is a result error. No automatic activation.")
    write_csv("timestamps.csv", ["Date", "SiteID", "pH (standard units)"], [["2026-01-15", "001", 7.1], ["2026-01-15T10:00:00-07:00", "001", 7.2], ["2026-11-01T01:30:00", "001", 7.3], ["2026-03-08T02:30:00", "001", 7.4], ["03/04/2026", "001", 7.5]], "time_decisions", "America/Denver: preserve date-only; normalize explicit offset to 17:00Z; fall DST overlap requires offset; spring gap is invalid; slash date requires selected format.")
    (OUT / "malformed.csv").write_text('Date,SiteID,ph\n2026-01-15,"001,7.2\n', encoding="utf-8")
    register("malformed.csv", "file_error", "Unclosed CSV quote blocks the entire file; no active-version change.")
    write_csv("duplicate_headers.csv", ["Date", "SiteID", "ph", "ph"], [["2026-01-15", "001", 7.2, 7.3]], "file_error", "Duplicate headers block import; do not pick one by position.")
    (OUT / "truncated.csv.gz").write_bytes((OUT / "valid_wide.csv.gz").read_bytes()[:-8])
    register("truncated.csv.gz", "file_error", "Gzip integrity failure blocks activation.")
    wb = Workbook()
    sheet = wb.active
    sheet.title = "History"
    sheet.append(headers)
    for r in rows:
        sheet.append(r)
    locations = wb.create_sheet("Locations")
    locations.append(["SiteID", "Latitude", "Longitude"])
    locations.append(["001", 40.1, -105.1])
    locations.append(["SYN-B", 40.2, -105.2])
    wb.save(OUT / "valid_workbook.xlsx")
    register("valid_workbook.xlsx", "accept", "Select History and Locations; three history rows, two locations, six results, string ID 001.", 3, 6)
    wb = Workbook()
    sheet = wb.active
    sheet.title = "History"
    sheet.append(["Date", "SiteID", "pH (standard units)"])
    sheet.append([datetime(2026, 1, 15), 1, "=7+0.2"])
    sheet["A2"].number_format = "yyyy-mm-dd"
    sheet["B2"].number_format = "000"
    wb.save(OUT / "excel_formula_and_id.xlsx")
    register("excel_formula_and_id.xlsx", "cell_decisions", "A2 is a date-only serial; B2 displays 001 but stores 1, requiring identifier choice; mapped formula C2 blocks that result even with a cached value.", 1)
    wb = Workbook()
    wb.epoch = CALENDAR_MAC_1904
    sheet = wb.active
    sheet.title = "History"
    sheet.append(["Date", "SiteID", "pH (standard units)"])
    sheet.append([datetime(2026, 1, 15), "001", 7.2])
    sheet["A2"].number_format = "yyyy-mm-dd"
    wb.save(OUT / "excel_1904_dates.xlsx")
    register("excel_1904_dates.xlsx", "accept", "Respect 1904 workbook epoch: observedDate 2026-01-15, observedAt null, one result.", 1, 1)
    (OUT / "manifest.json").write_text(json.dumps({"schemaVersion": 1, "synthetic": True, "cases": CASES}, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(CASES)} synthetic acceptance fixtures and manifest.")


if __name__ == "__main__":
    main()
