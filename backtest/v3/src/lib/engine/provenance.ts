import { CATALOG_BY_NAME } from "../catalog";
import { isRealPseudo, realAvailable, realCoverage } from "./realdata";
import { staticProvenance, SYNTHETIC, type Provenance } from "./realformulas";
import { resolveVariableName } from "./panel";

export type ProvenanceRow = Provenance & { name: string };

/** Where a descriptor's values come from right now (server-side: knows whether real data is loaded). */
export function provenanceOf(rawName: string): ProvenanceRow {
  const name = resolveVariableName(rawName);
  if (!realAvailable()) return { name: rawName, ...SYNTHETIC };
  if (isRealPseudo(name)) return { name: rawName, status: "derived", source: "SEC XBRL / prices (internal helper)" };
  const entry = CATALOG_BY_NAME.get(name);
  const p: Provenance = { ...staticProvenance(name, entry?.dataset ?? "") };
  const cov = realCoverage(name);
  if (cov !== null) {
    p.coverage = cov;
    if (cov === 0 && p.status !== "unavailable") {
      p.status = "unavailable";
      p.note = "no data for any name in the universe";
    }
  }
  return { name: rawName, ...p };
}
