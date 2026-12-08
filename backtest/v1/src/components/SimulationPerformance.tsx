import { CalendarBlank, ChartLine, Question } from "@phosphor-icons/react";
import {
  Badge,
  Card,
  CardHeader,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/primitives";
import type { SimulationResult } from "@/simulation/mockSimulation";

interface SimulationPerformanceProps {
  result: SimulationResult;
}

const tooltipCopy = {
  IR: "Information Ratio : mean(daily return) / std(daily return), ratio of mean returns to the volatility of those returns",
  TVR: "Turnover: It is the ratio of mean(dollars_traded) to (longbook + shortbook)/2.",
  DD: "Drawdown: ([peak to trough of highest cumulative pnl to subsequent lowest cumulative pnl]) / ((longbook + shortbook)/2)",
  Ret: "Annualized Return: cumulative_pnl / ((longbook + shortbook)/2) * (252/simulation_days)",
  "IR/sqrt(TVR)": "IR/sqrt(TVR): It is the Information Ratio divided by the square root of the Turnover.",
  Booksize: "It is the average long x short size of the alpha in millions of dollars.",
  NumStks: "It is the average number of stocks with long positions and the number of stocks with short positions.",
  Liq: "Liquidity in millions",
  LiqN: "Liquidity New",
  Region: "Simulation region",
};

export function SimulationPerformance({ result }: SimulationPerformanceProps) {
  const metrics = result.metrics;
  const entries = [
    { label: "IR", value: metrics.ir.toFixed(3) },
    { label: "TVR", value: metrics.tvr.toFixed(3) },
    { label: "DD", value: metrics.dd.toFixed(1) },
    { label: "Ret", value: metrics.ret.toFixed(3) },
    { label: "IR/sqrt(TVR)", value: metrics.irSqrtTvr.toFixed(3) },
    { label: "Booksize", value: `${metrics.longBook.toFixed(2)}x${metrics.shortBook.toFixed(2)}` },
    { label: "NumStks", value: `${Math.round(metrics.longStocks)}x${Math.round(metrics.shortStocks)}` },
    { label: "Liq", value: String(metrics.liq) },
    { label: "LiqN", value: String(metrics.liqN) },
    { label: "Region", value: metrics.region },
  ];

  return (
    <Card>
      <CardHeader className="performance-card-header">
        <div className="card-heading">
          <ChartLine size={16} weight="regular" className="heading-icon" />
          <span className="card-title">Simulation Performance</span>
          <Badge className="date-range-badge">
            <CalendarBlank size={13} />
            <span>{result.start.slice(0, 10)} — {result.end.slice(0, 10)}</span>
          </Badge>
        </div>
      </CardHeader>
      <div className="metrics-grid">
        {entries.map(({ label, value }) => (
          <div className="metric-tile" key={label}>
            <div className="metric-label-row">
              <span>{label}</span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="metric-help" type="button" aria-label={`About ${label}`}>
                    <Question size={14} weight="regular" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" align="start" className="metric-tooltip">
                  {tooltipCopy[label as keyof typeof tooltipCopy]}
                </TooltipContent>
              </Tooltip>
            </div>
            <div className="metric-value">{value}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}