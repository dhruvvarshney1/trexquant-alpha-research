import { ok } from "@/lib/http";
import { operatorDocs } from "@/engine/operators/registry";
import { METRIC_DEFINITIONS } from "@/engine/metrics/metrics";

export const dynamic = "force-dynamic";

export async function GET() {
  return ok({ operators: operatorDocs(), metricDefinitions: METRIC_DEFINITIONS });
}
