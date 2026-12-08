import { Suspense } from "react";
import AlphasView from "@/components/AlphasView";

export const dynamic = "force-dynamic";

export default function AlphasPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading…</div>}>
      <AlphasView />
    </Suspense>
  );
}
