import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowsClockwise,
  ChartLine,
  DownloadSimple,
  Lock,
  LockOpen,
  MagnifyingGlass,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  Selection,
} from "@phosphor-icons/react";
import {
  Chart as ChartJS,
  Decimation,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  TimeScale,
  Tooltip as ChartTooltip,
  type Chart as ChartInstance,
  type ChartDataset,
  type ChartOptions,
} from "chart.js";
import zoomPlugin from "chartjs-plugin-zoom";
import "chartjs-adapter-date-fns";
import { format } from "date-fns";
import {
  Card,
  CardHeader,
  Tabs,
  Toggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/primitives";
import type { SimulationResult } from "@/simulation/mockSimulation";

ChartJS.register(LineController, LineElement, PointElement, LinearScale, TimeScale, ChartTooltip, Legend, Decimation, zoomPlugin);

type ResultTab = "pnl" | "stocks" | "booksize";
type XYPoint = { x: number; y: number };

interface SimulationResultsProps {
  result: SimulationResult;
  code: string;
  dark: boolean;
}

const lineColors = ["rgb(54,162,235)", "rgb(255,99,132)", "rgb(255,206,86)", "rgb(75,192,192)"];
const fillColors = ["rgba(54,162,235,0.5)", "rgba(255,99,132,0.5)", "rgba(255,206,86,0.5)", "rgba(75,192,192,0.5)"];

function compactNumber(value: number) {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (abs >= 1_000) return `${Math.round(value / 1_000)}k`;
  return value.toFixed(1);
}

function alphaExpression(code: string) {
  const match = code.match(/^\s*alpha\s*=\s*(.+?)\s*$/m);
  return match?.[1]?.trim() || "<expr>";
}

function makeSeriesPoints(result: SimulationResult, values: number[]): XYPoint[] {
  return result.series.dates.map((date, index) => ({ x: Date.parse(date), y: values[index] }));
}

export function SimulationResults({ result, code, dark }: SimulationResultsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<ChartInstance<"line"> | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>("pnl");
  const [panningLocked, setPanningLocked] = useState(true);
  const expression = useMemo(() => alphaExpression(code), [code]);

  useEffect(() => {
    if (!canvasRef.current) return;
    chartRef.current?.destroy();

    let datasets: ChartDataset<"line", XYPoint[]>[];
    let axisTitle = "Dollars";
    if (activeTab === "pnl") {
      datasets = [{
        label: "Cumulative PnL",
        data: makeSeriesPoints(result, result.series.pnl),
        borderColor: lineColors[0],
        backgroundColor: fillColors[0],
        borderWidth: 1.5,
        pointRadius: 0,
        tension: 0,
      }];
    } else if (activeTab === "stocks") {
      axisTitle = "Num stocks";
      datasets = [
        { label: `Long Stocks ${expression}`, data: makeSeriesPoints(result, result.series.longStocks), borderColor: lineColors[0], backgroundColor: fillColors[0] },
        { label: `Short Stocks ${expression}`, data: makeSeriesPoints(result, result.series.shortStocks), borderColor: lineColors[1], backgroundColor: fillColors[1] },
        { label: `Long N ${expression}`, data: makeSeriesPoints(result, result.series.longN), borderColor: lineColors[2], backgroundColor: fillColors[2] },
        { label: `Short N ${expression}`, data: makeSeriesPoints(result, result.series.shortN), borderColor: lineColors[3], backgroundColor: fillColors[3] },
      ].map((dataset) => ({ ...dataset, borderWidth: 1.5, pointRadius: 0, tension: 0 }));
    } else {
      axisTitle = "Dollars (notional size)";
      datasets = [
        { label: "Long Size", data: makeSeriesPoints(result, result.series.longSize), borderColor: lineColors[0], backgroundColor: fillColors[0] },
        { label: "Short Size", data: makeSeriesPoints(result, result.series.shortSize), borderColor: lineColors[1], backgroundColor: fillColors[1] },
        { label: "Trades Buy", data: makeSeriesPoints(result, result.series.tradesBuy), borderColor: lineColors[2], backgroundColor: fillColors[2] },
        { label: "Trades Sell", data: makeSeriesPoints(result, result.series.tradesSell), borderColor: lineColors[3], backgroundColor: fillColors[3] },
      ].map((dataset) => ({ ...dataset, borderWidth: 1.5, pointRadius: 0, tension: 0 }));
    }

    const gridColor = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
    const textColor = dark ? "#a3a3a3" : "#666666";
    const options: ChartOptions<"line"> = {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      parsing: false,
      normalized: true,
      interaction: { mode: "index", intersect: false },
      plugins: {
        decimation: { enabled: true, algorithm: "lttb", samples: 1200 },
        legend: {
          display: activeTab !== "pnl",
          position: "top",
          align: "center",
          labels: {
            color: textColor,
            boxWidth: 12,
            boxHeight: 12,
            usePointStyle: true,
            pointStyle: "rectRounded",
            padding: 14,
            font: { size: 12 },
          },
        },
        tooltip: {
          mode: "index",
          intersect: false,
          backgroundColor: "hsl(0 0% 10%)",
          titleColor: "#ffffff",
          bodyColor: "#ffffff",
          padding: 10,
          displayColors: activeTab !== "pnl",
          callbacks: {
            title: (items) => items.length ? format(new Date(Number(items[0].parsed.x)), "MM/dd HH:mm") : "",
          },
        },
        zoom: {
          limits: { x: { min: "original", max: "original" } },
          pan: { enabled: !panningLocked, mode: "x" },
          zoom: {
            wheel: { enabled: true, modifierKey: "ctrl" },
            drag: {
              enabled: panningLocked,
              backgroundColor: "hsl(216 84% 52% / 0.16)",
              borderColor: "hsl(216 84% 52% / 0.6)",
              borderWidth: 1,
            },
            mode: "x",
          },
        },
      },
      scales: {
        x: {
          type: "time",
          time: { unit: "month", displayFormats: { month: "MMM yyyy" } },
          grid: { color: gridColor },
          border: { display: false },
          ticks: { color: textColor, font: { size: 12 }, maxTicksLimit: 10, maxRotation: 0, autoSkip: true },
        },
        y: {
          title: { display: true, text: axisTitle, color: textColor, font: { size: 12, weight: "normal" } },
          grid: { color: gridColor },
          border: { display: false },
          ticks: {
            color: textColor,
            font: { size: 12 },
            callback: (tickValue) => activeTab === "stocks" ? String(Math.round(Number(tickValue))) : compactNumber(Number(tickValue)),
          },
        },
      },
    };

    chartRef.current = new ChartJS(canvasRef.current, { type: "line", data: { datasets }, options });
    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, [activeTab, dark, expression, panningLocked, result]);

  const zoomBy = (factor: number) => chartRef.current?.zoom(factor);
  const resetZoom = () => chartRef.current?.resetZoom();

  const downloadChart = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `pysim-${activeTab}.png`;
    link.click();
  };

  return (
    <Card>
      <CardHeader>
        <div className="card-heading">
          <ChartLine size={16} weight="regular" className="heading-icon" />
          <span className="card-title">Simulation Results</span>
        </div>
      </CardHeader>
      <div className="results-body">
        <div className="results-toolbar">
          <Tabs.Root value={activeTab} onValueChange={(value) => setActiveTab(value as ResultTab)}>
            <Tabs.List aria-label="Simulation result chart" className="results-tabs">
              <Tabs.Trigger value="pnl">PNL</Tabs.Trigger>
              <Tabs.Trigger value="stocks">Num Stocks</Tabs.Trigger>
              <Tabs.Trigger value="booksize">Booksize</Tabs.Trigger>
            </Tabs.List>
          </Tabs.Root>

          <div className="chart-actions">
            <Tooltip>
              <TooltipTrigger asChild>
                <Toggle pressed={panningLocked} onPressedChange={setPanningLocked} aria-label="Lock or unlock panning" className="chart-action-button">
                  {panningLocked ? <Lock size={17} /> : <LockOpen size={17} />}
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>Lock/Unlock Panning</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" className="chart-action-button" aria-label="Reset chart" onClick={resetZoom}><ArrowsClockwise size={17} /></button>
              </TooltipTrigger>
              <TooltipContent>Reset</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" className="chart-action-button" aria-label="Zoom in" onClick={() => zoomBy(1.2)}><MagnifyingGlassPlus size={17} /></button>
              </TooltipTrigger>
              <TooltipContent>Zoom In</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" className="chart-action-button" aria-label="Zoom out" onClick={() => zoomBy(0.8)}><MagnifyingGlassMinus size={17} /></button>
              </TooltipTrigger>
              <TooltipContent>Zoom Out</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" className="chart-action-button" aria-label="Download chart" onClick={downloadChart}><DownloadSimple size={17} /></button>
              </TooltipTrigger>
              <TooltipContent>Download</TooltipContent>
            </Tooltip>
          </div>
        </div>

        <div className="chart-canvas-wrap">
          <canvas ref={canvasRef} onDoubleClick={resetZoom} aria-label={`${activeTab} simulation result chart`} role="img" />
        </div>
        <div className="chart-hints">
          <span className="chart-hint"><MagnifyingGlass size={12} /> Ctrl+Scroll to zoom</span>
          <span className="chart-hint"><Selection size={12} /> Click+Drag to select range</span>
          <span className="chart-hint"><ArrowsClockwise size={12} /> Double-click to reset zoom</span>
        </div>
      </div>
    </Card>
  );
}