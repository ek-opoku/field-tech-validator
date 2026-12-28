# Phase 2 synthetic acceptance fixtures

All locations, readings, and dates in this directory are invented for testing. No production rows or technician identities were copied. Workbook files are parser-test inputs, not polished reporting artifacts.

`manifest.json` records each input's checksum and expected importer behavior. It is the test oracle for Stage 3, not proof that an importer exists or passes. Expected result counts apply after the described mapping and decisions. Rows and normalized parameter results are different counts.

Coverage includes combined history/sites, raw and cleaned aliases, CSV/GZ equivalence, XLSX sheets and date epochs, string/formatted identifiers, formula rejection, unit conversions and incompatible units, ND and detection limits, measured/imputed/unknown provenance, duplicates, revised imports, coordinate conflicts, missing/zero coordinates, invalid values/dates, DST ambiguity, malformed CSV, duplicate headers, and truncated gzip.

Regenerate with the bundled Python runtime:

```powershell
& 'C:/Users/ekwop/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe' tools/phase2/build_fixtures.py
```

Workbook package timestamps can change when regenerated; the manifest records current file hashes. CSV and gzip fixture content is deterministic. Fixture generation is explicit and must not be run as an importer's production startup step.
