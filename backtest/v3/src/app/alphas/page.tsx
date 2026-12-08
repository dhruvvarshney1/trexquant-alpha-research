import type { Metadata } from "next";
import { AlphaLibraryClient } from "@/components/AlphaLibraryClient";
import { listAlphas } from "@/lib/store";

export const metadata: Metadata = { title: "Alpha Library — Vector Lab" };
export const dynamic = "force-dynamic";

export default async function AlphasPage() {
  const alphas = await listAlphas();
  return <AlphaLibraryClient initial={alphas} />;
}
