import ExperimentDetail from "@/components/ExperimentDetail";

export const dynamic = "force-dynamic";

export default async function ExperimentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ExperimentDetail id={Number(id)} />;
}
