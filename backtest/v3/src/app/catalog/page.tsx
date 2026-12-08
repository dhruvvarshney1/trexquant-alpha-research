import type { Metadata } from "next";
import { CatalogClient } from "@/components/CatalogClient";
import { listVariables } from "@/lib/store";

export const metadata: Metadata = { title: "Data Catalogue — Vector Lab" };
export const dynamic = "force-dynamic";

export default async function CatalogPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const variables = await listVariables();
  const dataset = typeof sp.dataset === "string" ? sp.dataset : undefined;
  return <CatalogClient initial={variables} initialDataset={dataset} />;
}
