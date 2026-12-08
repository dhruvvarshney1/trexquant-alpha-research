import { Suspense } from "react";
import CompareView from "@/components/CompareView";

export const dynamic = "force-dynamic";

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading…</div>}>
      <CompareView />
    </Suspense>
  );
}
