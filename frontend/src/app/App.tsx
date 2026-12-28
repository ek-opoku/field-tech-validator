import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { useRegisterSW } from 'virtual:pwa-register/react';
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  Check,
  CheckCircle2,
  Cloud,
  Database,
  Droplets,
  FolderOpen,
  HardDrive,
  LayoutDashboard,
  Menu,
  Plus,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Upload,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { db } from '../data/database';
import {
  createPracticeProject,
  exportRawRecovery,
  inspectStorage,
  requestPersistence,
  saveDraft,
  savePracticeRecord,
  storageError,
} from '../data/repository';
import {
  exportBackup,
  restoreBackup,
  validateBackup,
  MAX_BACKUP_BYTES,
  type CheckedBackup,
} from '../data/backup';
import type { Draft, Project } from '../domain/models';

const nav = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/setup', label: 'Project setup', icon: FolderOpen },
  { to: '/storage', label: 'Device storage', icon: HardDrive },
  { to: '/settings', label: 'Settings', icon: Settings2 },
];
const bytes = (n: number | null) =>
  n === null
    ? 'Unavailable'
    : n < 1024 * 1024
      ? `${(n / 1024).toFixed(1)} KB`
      : `${(n / 1024 / 1024).toFixed(1)} MB`;

function Note({
  projectId,
  draft,
  onDirty,
  run,
}: {
  projectId: string;
  draft?: Draft;
  onDirty: (dirty: boolean) => void;
  run: (fn: () => Promise<void>) => Promise<void>;
}) {
  const [text, setText] = useState(draft?.text ?? '');
  const [revision, setRevision] = useState(draft?.revision ?? 0);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (!dirty) {
      setText(draft?.text ?? '');
      setRevision(draft?.revision ?? 0);
    }
  }, [draft, dirty]);
  useEffect(() => {
    onDirty(dirty);
    return () => onDirty(false);
  }, [dirty, onDirty]);
  return (
    <section className="card">
      <div className="card-heading">
        <div>
          <h2>Workspace note</h2>
          <p>A simple way to check saving and recovery.</p>
        </div>
        <span className={`pill ${dirty ? 'amber' : ''}`}>
          {dirty ? 'Unsaved changes' : draft ? 'Saved on device' : 'New note'}
        </span>
      </div>
      <label htmlFor="note">Project note</label>
      <textarea
        id="note"
        maxLength={10000}
        rows={4}
        placeholder="Add a reminder for your next field visit…"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setDirty(true);
        }}
      />
      <div className="note-actions">
        <small>
          {draft
            ? `Last saved ${new Date(draft.updatedAt).toLocaleString()}`
            : 'Your note stays on this device until backed up.'}
        </small>
        <button
          disabled={!dirty}
          onClick={() =>
            void run(async () => {
              const saved = await saveDraft(projectId, text, revision);
              setRevision(saved.revision);
              setDirty(false);
            })
          }
        >
          Save note
        </button>
      </div>
    </section>
  );
}

function Empty({ onPractice, busy }: { onPractice: () => void; busy: boolean }) {
  return (
    <section className="welcome card">
      <div className="welcome-copy">
        <span className="eyebrow">READY FOR YOUR NEXT FIELD DAY</span>
        <h2>
          Your project.
          <br />
          Ready for the field.
        </h2>
        <p>
          Bring your locations and historical data together. Prepare online, then take your work
          with you.
        </p>
        <NavLink className="button" to="/setup">
          View project setup <ArrowRight size={18} />
        </NavLink>
        {__PRACTICE_ENABLED__ && (
          <button className="text-button" disabled={busy} onClick={onPractice}>
            Explore a practice project <ArrowRight size={16} />
          </button>
        )}
      </div>
      <div className="journey">
        <div className="journey-grid" />
        <div className="journey-node node-a">
          <FolderOpen size={23} />
          <span>Prepare your project</span>
        </div>
        <div className="journey-line" />
        <div className="journey-node node-b">
          <Droplets size={23} />
          <span>Collect in the field</span>
        </div>
        <div className="journey-node node-c">
          <ShieldCheck size={23} />
          <span>Keep every record</span>
        </div>
        <span className="journey-caption">FROM YOUR DESK TO THE FIELD</span>
      </div>
    </section>
  );
}

export function App() {
  const navigate = useNavigate();
  const route = useLocation();
  const [opened, setOpened] = useState(false),
    [fatal, setFatal] = useState('');
  const [online, setOnline] = useState(navigator.onLine),
    [menu, setMenu] = useState(false),
    [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(''),
    [error, setError] = useState(''),
    [dirty, setDirty] = useState(false);
  const [selected, setSelected] = useState('');
  const [health, setHealth] = useState<Awaited<ReturnType<typeof inspectStorage>> | null>(null);
  const [backup, setBackup] = useState<{ text: string; checked: CheckedBackup } | null>(null);
  const approvedUpdateReload = useRef(false);
  const {
    needRefresh: [needRefresh],
    offlineReady: [offlineReady],
  } = useRegisterSW({
    // Reload only through our explicit action after checking unsaved work and other tabs.
    onNeedReload() {},
    onRegisterError(e) {
      setError(`Offline shell could not be prepared: ${String(e)}. Reload when connected.`);
    },
  });
  const [controlled, setControlled] = useState(!!navigator.serviceWorker?.controller);
  const projects = useLiveQuery(() => (opened ? db.projects.toArray() : []), [opened], []);
  const project = projects.find((p) => p.id === selected);
  const details = useLiveQuery(async () => {
    if (!opened || !selected)
      return { locations: 0, results: 0, pending: 0, draft: undefined as Draft | undefined };
    const [locations, results, operations, draft] = await Promise.all([
      db.locations.where('projectId').equals(selected).count(),
      db.observations.where('projectId').equals(selected).count(),
      db.operations.where('projectId').equals(selected).toArray(),
      db.drafts.get(`note:${selected}`),
    ]);
    return {
      locations,
      results,
      pending: operations.filter((o) => o.status !== 'acknowledged').length,
      draft,
    };
  }, [opened, selected]);

  useEffect(() => {
    let alive = true;
    void db
      .open()
      .then(() => {
        if (alive) setOpened(true);
      })
      .catch((e) => {
        if (alive) setFatal(storageError(e));
      });
    const updated = () => {
      setOpened(false);
      setFatal(
        'A newer version opened your storage in another tab. Reload this tab to continue. Saved records have been preserved.',
      );
    };
    const blocked = () =>
      setError('Storage upgrade is waiting. Close other FieldTech Pro tabs, then reload.');
    window.addEventListener('fieldtech:database-updated', updated);
    window.addEventListener('fieldtech:database-blocked', blocked);
    return () => {
      alive = false;
      window.removeEventListener('fieldtech:database-updated', updated);
      window.removeEventListener('fieldtech:database-blocked', blocked);
    };
  }, []);
  useEffect(() => {
    const change = () => setOnline(navigator.onLine),
      control = () => setControlled(true);
    window.addEventListener('online', change);
    window.addEventListener('offline', change);
    navigator.serviceWorker?.addEventListener('controllerchange', control);
    return () => {
      window.removeEventListener('online', change);
      window.removeEventListener('offline', change);
      navigator.serviceWorker?.removeEventListener('controllerchange', control);
    };
  }, []);
  useEffect(() => {
    void inspectStorage()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, [details?.results, message]);
  useEffect(() => {
    if (!projects.length) return;
    if (!projects.some((p) => p.id === selected)) {
      let remembered = '';
      try {
        remembered = localStorage.getItem('fieldtech:last-project') ?? '';
      } catch {
        /* IDB remains the durable source; preference storage is optional. */
      }
      setSelected(projects.some((p) => p.id === remembered) ? remembered : projects[0].id);
    }
  }, [projects, selected]);
  useEffect(() => {
    try {
      if (selected) localStorage.setItem('fieldtech:last-project', selected);
    } catch {
      /* optional preference */
    }
  }, [selected]);
  useEffect(() => {
    const prevent = (event: BeforeUnloadEvent) => {
      if ((dirty || busy) && !approvedUpdateReload.current) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', prevent);
    return () => window.removeEventListener('beforeunload', prevent);
  }, [dirty, busy]);

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await action();
    } catch (e) {
      setError(storageError(e));
    } finally {
      setBusy(false);
    }
  }
  const practice = () =>
    void run(async () => {
      const id = await createPracticeProject();
      setSelected(id);
      navigate('/');
      setMessage(
        'Practice project created. All records here are synthetic and stay on this device.',
      );
    });
  const changeProject = (id: string) => {
    if (dirty) {
      setError('Save your note before switching projects.');
      return;
    }
    setSelected(id);
    setBackup(null);
  };
  async function applyUpdate() {
    if (dirty) throw new Error('Save your note before applying the update.');
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration?.waiting) {
      const count = await new Promise<number>((resolve, reject) => {
        const channel = new MessageChannel();
        const timer = setTimeout(() => {
          channel.port1.close();
          reject(new Error('Could not check other app tabs. Close other tabs and retry.'));
        }, 2000);
        channel.port1.onmessage = (event) => {
          clearTimeout(timer);
          channel.port1.close();
          resolve(event.data as number);
        };
        registration.waiting!.postMessage({ type: 'COUNT_CLIENTS' }, [channel.port2]);
      });
      if (count > 1)
        throw new Error(
          'Close other FieldTech Pro tabs before applying this update, so their unsaved work is protected.',
        );
    }
    const waiting = registration?.waiting;
    if (!waiting)
      throw new Error('The update is no longer waiting. Reload after saving your work.');
    approvedUpdateReload.current = true;
    await new Promise<void>((resolve, reject) => {
      const changed = () => {
        clearTimeout(timer);
        resolve();
        window.location.reload();
      };
      const timer = setTimeout(() => {
        navigator.serviceWorker.removeEventListener('controllerchange', changed);
        approvedUpdateReload.current = false;
        reject(
          new Error(
            'The update has not activated yet. Your work is saved; reload to check the current version.',
          ),
        );
      }, 10000);
      navigator.serviceWorker.addEventListener('controllerchange', changed, { once: true });
      waiting.postMessage({ type: 'SKIP_WAITING' });
    });
  }
  const shellReady = controlled || offlineReady;
  const notice = (icon: ReactNode, text: string) => (
    <div className="notice">
      {icon}
      <span>{text}</span>
    </div>
  );

  if (fatal)
    return (
      <main className="recovery-page">
        <Droplets size={38} />
        <h1>Let’s protect your saved work</h1>
        <p role="alert">{fatal}</p>
        <p>
          Do not clear site data. Existing records remain in the browser; no automatic reset is
          performed.
        </p>
        <button onClick={() => location.reload()}>Reload safely</button>
        <p>
          If reloading does not help, export the existing storage for recovery. This unencrypted
          snapshot requires review before it can be restored.
        </p>
        <button
          className="secondary"
          disabled={busy}
          onClick={() =>
            void run(async () => {
              const text = await exportRawRecovery();
              const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
              const a = document.createElement('a');
              a.href = url;
              a.download = 'fieldtech-pro-raw-recovery.json';
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
              setMessage('Recovery snapshot exported. Keep it private and do not clear site data.');
            })
          }
        >
          Export recovery snapshot
        </button>
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
      </main>
    );
  if (!opened)
    return (
      <main className="recovery-page" role="status">
        Opening FieldTech Pro storage…
      </main>
    );

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className={`sidebar ${menu ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-icon">
            <Droplets size={25} />
          </span>
          <span>
            FieldTech <strong>Pro</strong>
            <small>FIELD OPERATIONS</small>
          </span>
          <button
            aria-label="Close navigation"
            className="icon-button mobile-only"
            onClick={() => setMenu(false)}
          >
            <X />
          </button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={(e) => {
                if (dirty) {
                  e.preventDefault();
                  setError('Save your note before leaving this page.');
                } else setMenu(false);
              }}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="field-note">
            <ShieldCheck size={21} />
            <strong>Your work stays with you.</strong>
            <p>Local storage protects prepared work when you lose connection.</p>
          </div>
          <div className="sidebar-version">
            <span className="dot" />
            Foundation preview <span>v{__APP_VERSION__}</span>
          </div>
        </div>
      </aside>
      {menu && (
        <button className="scrim" aria-label="Dismiss navigation" onClick={() => setMenu(false)} />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-only"
              aria-label="Open navigation"
              onClick={() => setMenu(true)}
            >
              <Menu />
            </button>
            <span className="breadcrumb">
              Workspace <span>/</span> <strong>FieldTech Pro</strong>
            </span>
          </div>
          <div className="connection">
            {online ? <Wifi size={16} /> : <WifiOff size={16} />}
            <span>{online ? 'Device online' : 'Working offline'}</span>
          </div>
        </header>
        <main id="main">
          <div className="page-heading">
            <div>
              <span className="eyebrow">FIELDTECH PRO / WORKSPACE</span>
              <h1>
                {route.pathname === '/storage'
                  ? 'Device storage'
                  : route.pathname === '/setup'
                    ? 'Project setup'
                    : route.pathname === '/settings'
                      ? 'Workspace settings'
                      : 'Your field workspace'}
              </h1>
              <p>
                {project ? project.name : 'A prepared project is the start of a good field day.'}
              </p>
            </div>
            {projects.length > 0 && (
              <label className="project-picker">
                Active project
                <select
                  aria-label="Active project"
                  value={selected}
                  disabled={busy || dirty}
                  onChange={(e) => changeProject(e.target.value)}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} · {p.mode}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {project?.mode === 'practice' &&
            notice(
              <Activity size={18} />,
              'Practice project · Synthetic data only. Cloud connection and real field collection are not enabled in this preview.',
            )}
          {error && (
            <div role="alert" className="alert error">
              {error}
              <button
                className="icon-button"
                aria-label="Dismiss error"
                onClick={() => setError('')}
              >
                <X size={18} />
              </button>
            </div>
          )}
          {message && (
            <div role="status" className="alert success">
              <CheckCircle2 size={19} />
              {message}
            </div>
          )}
          {needRefresh && (
            <div className="alert update">
              <RefreshCw size={19} />
              <span>An app update is ready. Save your work before applying it.</span>
              <button disabled={busy || dirty} onClick={() => void run(applyUpdate)}>
                Apply update
              </button>
            </div>
          )}
          <div aria-busy={busy}>
            <Routes>
              <Route
                path="/"
                element={
                  <>
                    {!project ? (
                      <Empty onPractice={practice} busy={busy} />
                    ) : (
                      <section className="project-banner">
                        <span className="eyebrow">YOUR ACTIVE PROJECT</span>
                        <h2>Prepared to keep your work safe.</h2>
                        <p>
                          Check your workspace note, review local records, and keep a backup before
                          heading out.
                        </p>
                        <NavLink className="button secondary" to="/storage">
                          Review device storage <ArrowRight size={18} />
                        </NavLink>
                      </section>
                    )}
                    <div className="stat-grid">
                      <Stat
                        title="Locations on device"
                        value={details?.locations ?? 0}
                        icon={<FolderOpen />}
                        caption={project ? 'Available in this project' : 'Load with your base file'}
                      />
                      <Stat
                        title="Saved records"
                        value={details?.results ?? 0}
                        icon={<Database />}
                        caption="Committed to local storage"
                      />
                      <Stat
                        title="Waiting for cloud"
                        value={details?.pending ?? 0}
                        icon={<Cloud />}
                        caption="Cloud synchronization arrives in Stage 5"
                      />
                    </div>
                    {project ? (
                      <Note
                        key={project.id}
                        projectId={project.id}
                        draft={details?.draft}
                        onDirty={setDirty}
                        run={run}
                      />
                    ) : (
                      <section className="card next-steps">
                        <div className="card-heading">
                          <div>
                            <h2>A clear path to the field</h2>
                            <p>Your project setup will bring these essentials together.</p>
                          </div>
                          <span className="pill">Coming in Stages 3–5</span>
                        </div>
                        <div className="steps">
                          <Step
                            number="01"
                            title="Connect your project"
                            text="Sign in online and connect your team’s cloud workspace."
                          />
                          <Step
                            number="02"
                            title="Bring your base data"
                            text="Load history and locations from CSV, CSV.GZ, or Excel."
                          />
                          <Step
                            number="03"
                            title="Prepare for offline"
                            text="Keep your project resources available on your device."
                          />
                        </div>
                      </section>
                    )}
                  </>
                }
              />
              <Route
                path="/setup"
                element={
                  <section className="card setup-card">
                    <span className="large-icon">
                      <FolderOpen size={32} />
                    </span>
                    <h2>Start connected. Work anywhere.</h2>
                    <p>
                      Project initialization will need an internet connection. Your shared project,
                      cloud connection, and baseline must be verified before offline field work
                      begins.
                    </p>
                    <ol className="setup-list">
                      <li>
                        <span>1</span>
                        <div>
                          <strong>Sign in and connect your team</strong>
                          <p>Identity and cloud setup will be connected in Stage 5.</p>
                        </div>
                        <span className="pill amber">Not connected</span>
                      </li>
                      <li>
                        <span>2</span>
                        <div>
                          <strong>Load historical data and locations</strong>
                          <p>
                            CSV, CSV.GZ, and Excel import with mapping and preview arrives in Stage
                            3.
                          </p>
                        </div>
                      </li>
                      <li>
                        <span>3</span>
                        <div>
                          <strong>Verify your offline resources</strong>
                          <p>Download the approved project and prepare your trip.</p>
                        </div>
                      </li>
                    </ol>
                    <div className="notice">
                      <Cloud size={20} />
                      <span>
                        Production project creation is not available yet. No cloud credentials are
                        needed for this foundation preview.
                      </span>
                    </div>
                    {__PRACTICE_ENABLED__ && (
                      <button disabled={busy} onClick={practice}>
                        <Plus size={18} />
                        Create practice project
                      </button>
                    )}
                  </section>
                }
              />
              <Route
                path="/storage"
                element={
                  <>
                    <div className="storage-grid">
                      <section className="card">
                        <div className="card-heading">
                          <div>
                            <h2>Device storage health</h2>
                            <p>Shared by this app’s local records and cached files.</p>
                          </div>
                          <HardDrive className="muted" />
                        </div>
                        <div className="storage-number">
                          {bytes(health?.usage ?? null)}
                          <span> used {health?.quota ? `of ${bytes(health.quota)}` : ''}</span>
                        </div>
                        <progress
                          aria-label="Device storage usage"
                          max={health?.quota || 1}
                          value={health?.usage ?? 0}
                        />
                        <div className="key-value">
                          <span>Persistence request</span>
                          <strong>
                            {health?.persistent ? 'Granted by browser' : 'Not guaranteed'}
                          </strong>
                        </div>
                        <p className="helper">
                          Browsers can remove local data. Keep backups even when persistence is
                          granted.
                        </p>
                        <button
                          className="secondary"
                          disabled={busy}
                          onClick={() =>
                            void run(async () => {
                              const granted = await requestPersistence();
                              setHealth(await inspectStorage());
                              setMessage(
                                granted
                                  ? 'The browser granted persistent storage. Continue making regular backups.'
                                  : 'The browser did not grant persistent storage. You can continue, but keep a backup of important work.',
                              );
                            })
                          }
                        >
                          <ShieldCheck size={17} />
                          Request persistent storage
                        </button>
                        <button
                          className="text-button"
                          disabled={busy}
                          onClick={() =>
                            void run(async () => {
                              setHealth(await inspectStorage());
                              setMessage('Storage estimate refreshed.');
                            })
                          }
                        >
                          <RefreshCw size={16} />
                          Refresh estimate
                        </button>
                      </section>
                      <section className="card">
                        <div className="card-heading">
                          <div>
                            <h2>Offline readiness</h2>
                            <p>Know what will be available without a connection.</p>
                          </div>
                          <WifiOff className="muted" />
                        </div>
                        <StatusRow
                          done={shellReady}
                          title="Application shell"
                          text={
                            shellReady
                              ? 'Cached for this browser and address'
                              : 'Use the built preview to verify offline loading'
                          }
                        />
                        <StatusRow
                          done={!!project}
                          title="Local project"
                          text={
                            project ? 'Project stored on this device' : 'No project has been loaded'
                          }
                        />
                        <StatusRow
                          done={false}
                          title="Cloud project connection"
                          text="Available after Stage 5 integration"
                        />
                        <p className="helper">
                          Shell readiness does not mean a production trip is ready. Offline data
                          belongs to this browser and website address.
                        </p>
                      </section>
                    </div>
                    <section className="card">
                      <div className="card-heading">
                        <div>
                          <h2>Backup and recovery</h2>
                          <p>
                            Keep a portable copy of your project, notes, records, and pending
                            operations.
                          </p>
                        </div>
                        <span className="pill">Verified checksums</span>
                      </div>
                      <p className="helper">
                        Backup files are not encrypted. Store them privately. This foundation
                        supports packages up to 50 MiB.
                      </p>
                      <div className="backup-actions">
                        <button
                          disabled={!project || busy}
                          onClick={() =>
                            void run(async () => {
                              const text = await exportBackup(selected);
                              const url = URL.createObjectURL(
                                new Blob([text], { type: 'application/json' }),
                              );
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `fieldtech-pro-${selected.slice(0, 8)}.json`;
                              a.click();
                              setTimeout(() => URL.revokeObjectURL(url), 1000);
                              setMessage(
                                'Backup prepared with record counts and integrity checks. Save it in a private location.',
                              );
                            })
                          }
                        >
                          <ArrowDownToLine size={18} />
                          Export project backup
                        </button>
                        <label className={`file-button ${busy ? 'disabled' : ''}`}>
                          <Upload size={18} />
                          Inspect a backup
                          <input
                            type="file"
                            aria-label="Inspect a backup"
                            accept=".json,application/json"
                            disabled={busy}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              setBackup(null);
                              void run(async () => {
                                if (file.size > MAX_BACKUP_BYTES)
                                  throw new Error('Backup exceeds the 50 MiB limit.');
                                const text = await file.text();
                                const checked = await validateBackup(text);
                                setBackup({ text, checked });
                              });
                            }}
                          />
                        </label>
                      </div>
                      {backup && (
                        <div className="backup-preview">
                          <h3>{backup.checked.project.name}</h3>
                          <p>
                            {backup.checked.records.length} records verified ·{' '}
                            {backup.checked.manifest.pendingOperations} pending operations ·{' '}
                            {backup.checked.project.mode} project
                          </p>
                          <p>
                            Restore adds missing records and preserves their IDs. If newer work
                            conflicts, the entire restore is cancelled.
                          </p>
                          <button
                            disabled={
                              busy ||
                              backup.checked.project.mode !== 'practice' ||
                              !__PRACTICE_ENABLED__
                            }
                            onClick={() =>
                              void run(async () => {
                                const id = await restoreBackup(backup.text);
                                setSelected(id);
                                setBackup(null);
                                setMessage(
                                  'Backup restored. Record identities and pending operations were preserved.',
                                );
                              })
                            }
                          >
                            Confirm restore
                          </button>
                          <button className="text-button" onClick={() => setBackup(null)}>
                            Cancel
                          </button>
                          {backup.checked.project.mode === 'cloud' && (
                            <p>
                              Cloud restore needs online authorization and reconciliation, available
                              in Stage 5.
                            </p>
                          )}
                        </div>
                      )}
                    </section>
                    {project?.mode === 'practice' && (
                      <section className="card practice-check">
                        <div>
                          <h2>Try a storage check</h2>
                          <p>
                            Save a synthetic pH record, reload the app, then export a backup. This
                            exercises the local record and its pending operation together.
                          </p>
                        </div>
                        <button
                          disabled={busy}
                          className="secondary"
                          onClick={() =>
                            void run(async () => {
                              await savePracticeRecord(selected);
                              setMessage(
                                'Practice record saved locally with its pending operation and audit entry.',
                              );
                            })
                          }
                        >
                          <Plus size={18} />
                          Save practice record
                        </button>
                      </section>
                    )}
                  </>
                }
              />
              <Route
                path="/settings"
                element={
                  <section className="card settings-card">
                    <h2>About your workspace</h2>
                    <div className="key-value">
                      <span>Application</span>
                      <strong>FieldTech Pro</strong>
                    </div>
                    <div className="key-value">
                      <span>Version</span>
                      <strong>{__APP_VERSION__} · Stage 2 foundation</strong>
                    </div>
                    <div className="key-value">
                      <span>Build</span>
                      <strong>
                        {__PRACTICE_ENABLED__ ? 'Practice-enabled preview' : 'Production shell'}
                      </strong>
                    </div>
                    <div className="key-value">
                      <span>Project timezone</span>
                      <strong>{project?.timezone ?? 'Selected during initialization'}</strong>
                    </div>
                    <h3>Use it on your device</h3>
                    <p>
                      In a supported browser, use its “Install app” or “Add to Home Screen” action.
                      On iPhone or iPad, look in the browser’s share menu. Installation and offline
                      caching require a secure website or localhost.
                    </p>
                    <h3>What comes next</h3>
                    <p>
                      Stage 3 adds base-file import. Stage 4 adds field workflows. Stage 5 connects
                      sign-in and cloud synchronization. No production account or connection is
                      simulated here.
                    </p>
                  </section>
                }
              />
              <Route
                path="*"
                element={
                  <section className="card">
                    <h2>Page not found</h2>
                    <NavLink to="/">Return to overview</NavLink>
                  </section>
                }
              />
            </Routes>
          </div>
          <footer className="page-footer">
            <span>FieldTech Pro</span>
            <span>Built for the work beyond the desk.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
function Stat({
  title,
  value,
  icon,
  caption,
}: {
  title: string;
  value: number;
  icon: ReactNode;
  caption: string;
}) {
  return (
    <section className="card stat">
      <div className="stat-title">
        {title}
        <span>{icon}</span>
      </div>
      <strong>{value}</strong>
      <small>{caption}</small>
    </section>
  );
}
function Step({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <div className="step">
      <span>{number}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
function StatusRow({ done, title, text }: { done: boolean; title: string; text: string }) {
  return (
    <div className="status-row">
      <span className={done ? 'status-check yes' : 'status-check'}>
        {done ? <Check size={17} /> : <span />}
      </span>
      <div>
        <strong>{title}</strong>
        <small>{text}</small>
      </div>
    </div>
  );
}
