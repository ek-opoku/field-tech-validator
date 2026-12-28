# FieldTech Pro development

Stage 2 is a separate React application. The original Streamlit app still runs from `Dashboard.py` on port 8501. No legacy data file is loaded into this preview automatically.

## Start the new app

From the project root in PowerShell:

```powershell
.\start_phase2.ps1
```

Open [the development preview](http://127.0.0.1:5173). Keep the terminal open; code changes refresh automatically. Press Ctrl+C to stop. The default development server does not register the offline service worker.

If PowerShell blocks local script execution, use the equivalent commands without changing execution policy:

```powershell
cd frontend
npm run dev
```

On another checkout, install Node.js 22.12+ and run `npm ci` in `frontend` first. Versions are pinned in `package-lock.json`. The implementation was built with Node 24.16.0; use a compatible supported Node release when deploying.

## Test offline behavior

Stop any previous preview on port 4173, then from the project root:

```powershell
.\start_phase2.ps1 -Mode preview
```

Or run `npm run build:practice` followed by `npm run preview` from `frontend`. Open [the built practice preview](http://127.0.0.1:4173).

1. Select **Explore a practice project**. Its location and measurements are synthetic and never sent to a cloud service.
2. Enter a workspace note and select **Save note**.
3. Open **Device storage**, select **Save practice record**, and confirm the local-save message.
4. Wait until **Application shell** says **Cached for this browser and address**.
5. Disconnect the device from the network or use browser developer tools' Offline mode. Reload and check the note and saved-record count.
6. Export a project backup. Inspect it in another browser profile at the same preview URL and confirm restore. IDs, pending operations, and notes should reconcile.

Use the same address consistently. `localhost`, `127.0.0.1`, and different ports have separate storage. Restarting the server does not transfer records between these origins. Private/incognito browser storage may disappear when the session closes.

Practice projects are available in development and explicitly built practice previews only. `npm run build` produces the production shell without practice provisioning. Real online sign-in/project setup and cloud restore are gated until Stage 5; base-file import is Stage 3 and field collection is Stage 4.

## Phone and tablet testing

The responsive shell supports small touch layouts. Physical iPhone/iPad and Android offline/install tests still require real devices and a trusted HTTPS staging address. A phone's `localhost` points to that phone, not this computer. The default server binds only to this computer; use an approved HTTPS staging deployment for multi-device testing rather than exposing the development server publicly.

Browser install actions vary. Use Install App/Add to Home Screen where offered. An installed icon does not by itself prove all project resources are available offline; check Device storage and later trip-readiness checks.

## Automated verification

```powershell
npm test
npm run build -- --outDir dist-production
npm run build:practice
npx playwright install chromium firefox webkit
npm run test:e2e
```

The browser suite starts practice and production preview servers on 4173 and 4174. Close existing preview servers when testing a newly built bundle; otherwise a reused server could serve an older build. Tests use isolated browser contexts and temporary profiles; they do not delete your browser's workspace.

Tests cover transactions, multi-tab revisions, migration rollback, offline shell loading, full browser restart, backup integrity/recovery, storage denial, and production gating. Test reports go to ignored `test-results/` and `playwright-report/`. Desktop WebKit is engine-level coverage, not proof of physical Safari/iOS behavior.

## Recovery and current limits

- No automatic database deletion, reset, or cache cleanup of field records is performed.
- A failed storage upgrade offers a read-only raw recovery export. Keep this unencrypted snapshot private; it needs review/conversion before normal restore.
- Normal backups include a manifest, per-record SHA-256 checksums, an overall checksum, notes, attachment bytes, and pending operations. They detect corruption but do not authenticate the file author or encrypt data.
- Foundation backups have a 50 MiB serialized-package limit. Stage 3 must extend the backup format or reduce the validated dataset envelope before enabling large historical imports. Do not promise recovery for a million-result baseline using this in-memory JSON format.
- Restore revalidates the actual file and commits atomically. Existing equal records are left alone; conflicts with newer saved work cancel the entire restore.
- Browser persistence is a request, not a guarantee. Keep independent backups. Clearing site data outside the app can delete local records.
- New service workers wait for an explicit update action. Save the note and close other app tabs first; the update check refuses to activate while another tab might have unsaved work.
