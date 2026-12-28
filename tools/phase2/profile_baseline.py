"""Read-only baseline profiling for the Stage 1 data contract (standard library)."""
from __future__ import annotations

import csv
import gzip
import hashlib
import io
import json
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "docs" / "phase2" / "baseline-profile.json"
FILES = (
    "data_wide.csv", "processed_water_data.csv", "data_wide_sites.csv",
    "data_wide_imputed.csv", "data_wide_imputed.csv.gz",
)
SITE_KEYS = ("SiteID", "MonitoringLocationIdentifier", "monitoring_location_id")
DATE_KEYS = ("Date", "ActivityStartDate", "activity_start_date")
LAT_KEYS = ("Latitude", "ActivityLocation/LatitudeMeasure", "latitude")
LON_KEYS = ("Longitude", "ActivityLocation/LongitudeMeasure", "longitude")
MISSING = {"", "na", "n/a", "null", "nan", "none"}


def profile(path: Path) -> dict:
    raw = path.read_bytes()
    payload = gzip.decompress(raw) if path.suffix == ".gz" else raw
    reader = csv.DictReader(io.StringIO(payload.decode("utf-8-sig")), strict=True)
    headers = reader.fieldnames or []
    choose = lambda options: next((x for x in options if x in headers), None)
    site_key, date_key = choose(SITE_KEYS), choose(DATE_KEYS)
    lat_key, lon_key = choose(LAT_KEYS), choose(LON_KEYS)
    sites, dates, exact_rows, site_dates = set(), [], Counter(), Counter()
    coordinates = defaultdict(set)
    missing, qualified = Counter(), Counter()
    malformed = invalid_dates = invalid_coords = missing_sites = rows = 0
    for row in reader:
        rows += 1
        malformed += int(None in row or any(v is None for v in row.values()))
        exact_rows[tuple(str(row.get(h, "")) for h in headers)] += 1
        for h in headers:
            value = str(row.get(h) or "").strip()
            missing[h] += int(value.lower() in MISSING)
            qualified[h] += int(value.startswith(("<", ">")) or value.lower() == "nd")
        site = (row.get(site_key) or "").strip() if site_key else ""
        missing_sites += int(not site)
        if site:
            sites.add(site)
        when = (row.get(date_key) or "").strip() if date_key else ""
        if date_key:
            try:
                dates.append(date.fromisoformat(when[:10]).isoformat())
            except ValueError:
                invalid_dates += 1
            site_dates[(site, when)] += 1
        if lat_key and lon_key:
            lat, lon = row.get(lat_key), row.get(lon_key)
            if lat and lon:
                try:
                    a, b = float(lat), float(lon)
                    if not (-90 <= a <= 90 and -180 <= b <= 180):
                        invalid_coords += 1
                    else:
                        coordinates[site].add((a, b))
                except ValueError:
                    invalid_coords += 1
    return {
        "file": path.name, "file_bytes": len(raw), "decoded_bytes": len(payload),
        "sha256": hashlib.sha256(raw).hexdigest(),
        "decoded_sha256": hashlib.sha256(payload).hexdigest(),
        "rows": rows, "columns": headers, "unique_sites": len(sites),
        "date_range": [min(dates), max(dates)] if dates else None,
        "exact_duplicate_rows_beyond_first": sum(n - 1 for n in exact_rows.values()),
        "repeated_site_date_rows_beyond_first": sum(n - 1 for n in site_dates.values()),
        "sites_with_multiple_coordinate_pairs": sum(len(v) > 1 for v in coordinates.values()),
        "missing_site_rows": missing_sites, "invalid_date_rows": invalid_dates,
        "invalid_coordinate_rows": invalid_coords, "malformed_rows": malformed,
        "missing_cells_by_column": dict(missing),
        "qualified_cells_by_column": {k: v for k, v in qualified.items() if v},
        "provenance": "unknown; filename suggests imputation, but no per-value evidence" if "imputed" in path.name else "unknown; source lineage not established",
    }


def main() -> None:
    result = {
        "profile_version": 1,
        "scope": "Read-only shape/quality profile; date checks inspect ISO date prefix, not full timestamp validity. Repeated site/date is not proof of duplicate measurements.",
        "files": [profile(ROOT / name) for name in FILES if (ROOT / name).exists()],
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    for f in result["files"]:
        print(f'{f["file"]}: {f["rows"]} rows, {f["unique_sites"]} sites, dates={f["date_range"]}, duplicate rows={f["exact_duplicate_rows_beyond_first"]}, coordinate conflicts={f["sites_with_multiple_coordinate_pairs"]}')


if __name__ == "__main__":
    main()
