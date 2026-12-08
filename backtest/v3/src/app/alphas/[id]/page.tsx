import { notFound } from "next/navigation";
import { AlphaDetailClient } from "@/components/AlphaDetailClient";
import { getAlpha, listRuns } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AlphaDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const alpha = await getAlpha(id);
  if (!alpha) notFound();
  const runs = await listRuns({ alphaId: id, limit: 40 });
  const runId = typeof sp.run === "string" ? sp.run : null;
  return <AlphaDetailClient alpha={alpha} runs={runs} initialRunId={runId} />;
}
