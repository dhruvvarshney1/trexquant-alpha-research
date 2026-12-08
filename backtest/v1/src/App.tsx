import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import {
  ArrowUDownLeft,
  Circle,
  CircleNotch,
  Clock,
  ClockCounterClockwise,
  Cpu,
  WarningCircle,
} from "@phosphor-icons/react";
import { format } from "date-fns";
import { CodeEditor } from "@/components/CodeEditor";
import { SimulationPerformance } from "@/components/SimulationPerformance";
import { SimulationResults } from "@/components/SimulationResults";
import { WorkspaceSidebar, type ThemeMode } from "@/components/WorkspaceSidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardHeader,
  Input,
  Kbd,
  ToggleGroup,
  TooltipProvider,
} from "@/components/ui/primitives";
import {
  simulationApi,
  type SimulationError,
  type SimulationMode,
  type SimulationPoll,
  type SimulationResult,
  type SimulationStatus,
} from "@/simulation/mockSimulation";

const DEFAULT_CODE = "\nalpha = ";
const COMPANY_NAME = "Northstar Quant Labs";
const COMPETITION_END = Date.now() + ((18 * 24 + 4) * 60 + 48) * 60 * 1000 + 29_000;
const savedAlphaKey = (id: string) => `pysim.alpha.${id}`;

interface SavedAlpha {
  code: string;
  mode: SimulationMode;
  lookback: number;
  result: SimulationResult | null;
}

interface RunProgress {
  jobId: string;
  status: SimulationStatus;
  progress: number;
  etaSeconds: number;
}

function stageLabel(status: SimulationStatus) {
  if (status === "queued") return "Job Queued";
  if (status === "loading_data") return "Loading Data";
  if (status === "generating_results") return "Generating Results";
  if (status === "executing_alpha_code" || status === "simulating") return "Simulating...";
  return "Simulation Complete";
}

function formatEta(seconds: number) {
  const safeSeconds = Math.max(0, seconds);
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, "0")}:${String(safeSeconds % 60).padStart(2, "0")}`;
}

function makeAlphaId(result: SimulationResult) {
  const entropy = `${result.hash}:${Date.now()}:${Math.random()}`;
  let hash = 0;
  for (let index = 0; index < entropy.length; index += 1) hash = (Math.imul(hash, 31) + entropy.charCodeAt(index)) | 0;
  return String(100000 + (Math.abs(hash) % 900000));
}

function Countdown() {
  const targetRef = useRef(COMPETITION_END);
  const [remaining, setRemaining] = useState(targetRef.current - Date.now());

  useEffect(() => {
    const update = () => setRemaining(Math.max(0, targetRef.current - Date.now()));
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const seconds = Math.floor(remaining / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return (
    <div className="competition-countdown" aria-label="Competition ends in">
      <Clock size={13} weight="regular" />
      <span>Competition Ends</span>
      <strong>{days}d {hours}h {String(minutes).padStart(2, "0")}m {String(secs).padStart(2, "0")}s</strong>
    </div>
  );
}

function AlphaHeader({ alphaId, onNewAlpha }: { alphaId?: string; onNewAlpha: () => void }) {
  return (
    <header className="app-header">
      <div className="header-left">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><span>Equities</span></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink href="/alpha/" onClick={(event) => { event.preventDefault(); onNewAlpha(); }}>Alphas</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{alphaId || "(Unsaved)"}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Countdown />
      </div>
      <div className="header-actions">
        <Button variant="accent" className="new-alpha-button" onClick={onNewAlpha}>New Alpha</Button>
        <Kbd className="header-kbd">⌃+⇧+O</Kbd>
      </div>
    </header>
  );
}

function AlphaPage({ dark, onNewAlpha }: { dark: boolean; onNewAlpha: () => void }) {
  const { id: alphaId } = useParams();
  const navigate = useNavigate();
  const [code, setCode] = useState(DEFAULT_CODE);
  const [mode, setMode] = useState<SimulationMode>("fast");
  const [lookback, setLookback] = useState("300");
  const [wrap, setWrap] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [runProgress, setRunProgress] = useState<RunProgress | null>(null);
  const [runError, setRunError] = useState<SimulationError | null>(null);
  const runTokenRef = useRef(0);
  const activeJobRef = useRef<string | null>(null);

  useEffect(() => {
    setRunProgress(null);
    setRunError(null);
    if (!alphaId) {
      setCode(DEFAULT_CODE);
      setMode("fast");
      setLookback("300");
      setResult(null);
      return;
    }

    try {
      const saved = localStorage.getItem(savedAlphaKey(alphaId));
      if (saved) {
        const parsed = JSON.parse(saved) as SavedAlpha;
        setCode(parsed.code ?? DEFAULT_CODE);
        setMode(parsed.mode === "slow" ? "slow" : "fast");
        setLookback(String(parsed.lookback ?? 300));
        setResult(parsed.result ?? null);
      } else {
        setCode(DEFAULT_CODE);
        setMode("fast");
        setLookback("300");
        setResult(null);
      }
    } catch {
      setCode(DEFAULT_CODE);
      setMode("fast");
      setLookback("300");
      setResult(null);
    }
  }, [alphaId]);

  useEffect(() => () => {
    runTokenRef.current += 1;
    if (activeJobRef.current) void simulationApi.deleteSimulation(activeJobRef.current);
  }, []);

  const cancelSimulation = useCallback(async () => {
    const jobId = activeJobRef.current;
    runTokenRef.current += 1;
    activeJobRef.current = null;
    setRunProgress(null);
    if (jobId) await simulationApi.deleteSimulation(jobId);
  }, []);

  const runSimulation = useCallback(async () => {
    if (runProgress) return;
    setRunError(null);
    const token = runTokenRef.current + 1;
    runTokenRef.current = token;

    try {
      const request = {
        code,
        mode,
        ...(mode === "slow" ? { lookback: Math.max(1, Number(lookback) || 300) } : {}),
      };
      const { jobId } = await simulationApi.postSimulate(request);
      if (runTokenRef.current !== token) {
        await simulationApi.deleteSimulation(jobId);
        return;
      }
      activeJobRef.current = jobId;
      setRunProgress({ jobId, status: "queued", progress: 0, etaSeconds: 5 });

      const poll = async () => {
        if (runTokenRef.current !== token) return;
        const response: SimulationPoll = await simulationApi.getSimulation(jobId);
        if (runTokenRef.current !== token) return;

        if (response.status === "error") {
          activeJobRef.current = null;
          setRunProgress(null);
          setRunError(response.error ?? { message: "Failed to submit simulation", traceback: "RuntimeError: Simulation failed" });
          return;
        }

        if (response.status === "success" && response.result) {
          activeJobRef.current = null;
          setRunProgress(null);
          setResult(response.result);
          const newId = makeAlphaId(response.result);
          const saved: SavedAlpha = {
            code,
            mode,
            lookback: Math.max(1, Number(lookback) || 300),
            result: response.result,
          };
          localStorage.setItem(savedAlphaKey(newId), JSON.stringify(saved));
          navigate(`/alpha/${newId}`, { replace: true });
          return;
        }

        setRunProgress({
          jobId,
          status: response.status,
          progress: response.progress,
          etaSeconds: response.etaSeconds,
        });
        window.setTimeout(poll, 1000);
      };

      await poll();
    } catch (error) {
      activeJobRef.current = null;
      setRunProgress(null);
      setRunError({
        message: "Failed to submit simulation",
        traceback: `Traceback (most recent call last):\n  ${error instanceof Error ? error.message : "Unexpected simulation error"}`,
      });
    }
  }, [code, lookback, mode, navigate, runProgress]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "Enter") {
        event.preventDefault();
        if (!runProgress) void runSimulation();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [runProgress, runSimulation]);

  const etaSeconds = runProgress?.etaSeconds ?? 0;
  const completionTime = result ? format(new Date(result.completedAt), "MMMM d, yyyy 'at' HH:mm:ss") : "";

  return (
    <>
      <AlphaHeader alphaId={alphaId} onNewAlpha={onNewAlpha} />
      <div className="workspace-content">
        <Card>
          <CardHeader>
            <div className="card-heading">
              <Circle className="editor-heading-dot" size={15} weight="fill" />
              <span className="card-title">Alpha Editor</span>
            </div>
            <Button
              variant="secondary"
              size="icon"
              className={`wrap-toggle${wrap ? " is-pressed" : ""}`}
              onClick={() => setWrap((current) => !current)}
              aria-label={wrap ? "Disable line wrap" : "Enable line wrap"}
              title="Toggle line wrap"
            >
              <ArrowUDownLeft size={16} />
            </Button>
          </CardHeader>

          <div className="editor-surface">
            <CodeEditor key={alphaId || "new-alpha"} value={code} onChange={setCode} wrap={wrap} />
          </div>

          <div className="editor-controls">
            <div className="editor-control-left">
              <Cpu size={16} className="control-cpu" />
              <ToggleGroup.Root
                type="single"
                value={mode}
                onValueChange={(value) => { if (value) setMode(value as SimulationMode); }}
                className="mode-toggle-group"
                aria-label="Simulation mode"
              >
                <ToggleGroup.Item value="fast" className="mode-toggle-item">Fast OS</ToggleGroup.Item>
                <ToggleGroup.Item value="slow" className="mode-toggle-item">Slow OS</ToggleGroup.Item>
              </ToggleGroup.Root>
              {mode === "slow" && (
                <div className="lookback-control">
                  <ClockCounterClockwise size={16} />
                  <Input
                    className="lookback-input"
                    type="number"
                    min={1}
                    value={lookback}
                    onChange={(event) => setLookback(event.target.value)}
                    aria-label="Lookback window"
                  />
                </div>
              )}
            </div>
            <div className="editor-control-right">
              <Button
                variant={runProgress ? "secondary" : "accent"}
                className="run-button"
                onClick={() => runProgress ? void cancelSimulation() : void runSimulation()}
              >
                {runProgress ? <><CircleNotch size={15} className="spin-icon" /><span>Cancel</span></> : <><span>Run Simulation</span><Kbd className="button-kbd">⌃+↵</Kbd></>}
              </Button>
            </div>
          </div>

          {runProgress && (
            <div className="simulation-progress" aria-live="polite">
              <div className="progress-copy">
                <span>{stageLabel(runProgress.status)}</span>
                <span className="progress-eta">Est. Time Left: {formatEta(etaSeconds)}</span>
              </div>
              <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={runProgress.progress}>
                <div className="progress-fill" style={{ width: `${Math.max(4, runProgress.progress)}%` }} />
              </div>
            </div>
          )}

          {runError && (
            <div className="simulation-error-area">
              <div className="simulation-error-message">
                <WarningCircle size={16} weight="fill" />
                <strong>Simulation failed</strong>
                <span>{runError.message}</span>
              </div>
              <div className="text-output-panel">
                <div className="text-output-title">Text Output</div>
                <pre>{runError.traceback}</pre>
              </div>
            </div>
          )}
        </Card>

        {result && <SimulationPerformance result={result} />}
        {result && <SimulationResults result={result} code={code} dark={dark} />}
        {result && (
          <Card className="simulation-footer">
            <div>Copyright © {COMPANY_NAME}</div>
            <div>{result.hash}</div>
            <div>{completionTime}</div>
          </Card>
        )}
      </div>
    </>
  );
}

function AppShell() {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1024);
  const [theme, setTheme] = useState<ThemeMode>(() => (localStorage.getItem("pysim.theme") === "dark" ? "dark" : "light"));
  const [workspaceEpoch, setWorkspaceEpoch] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem("pysim.theme", theme);
  }, [theme]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const update = (event: MediaQueryListEvent) => setCollapsed(event.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const startNewAlpha = useCallback(() => {
    setWorkspaceEpoch((current) => current + 1);
    navigate("/alpha/", { replace: false });
  }, [navigate]);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "o") {
        event.preventDefault();
        startNewAlpha();
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [startNewAlpha]);

  return (
    <TooltipProvider delayDuration={180}>
      <div className="app-shell">
        <WorkspaceSidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((current) => !current)}
          onNewAlpha={startNewAlpha}
          theme={theme}
          onThemeChange={setTheme}
        />
        <main className={`workspace-main${collapsed ? " is-collapsed" : ""}`}>
          <Routes key={workspaceEpoch}>
            <Route path="/" element={<Navigate to="/alpha/" replace />} />
            <Route path="/alpha" element={<Navigate to="/alpha/" replace />} />
            <Route path="/alpha/" element={<AlphaPage dark={theme === "dark"} onNewAlpha={startNewAlpha} />} />
            <Route path="/alpha/:id" element={<AlphaPage dark={theme === "dark"} onNewAlpha={startNewAlpha} />} />
            <Route path="*" element={<Navigate to="/alpha/" replace />} />
          </Routes>
        </main>
      </div>
    </TooltipProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}