// AI Movie Producer — runnable core demo (Node mirror of the Kotlin domain core).
// Mirrors android/.../domain/{Models,Gates,BoardEngine,Credits,Jobs,Provenance}.kt:
// 12 lanes, 9 card states, gate chain G1->G2->GC->G3->G4->G5->G6->G7 (GC =
// character/consent gate), clearance, WIP limits, critical path, stale
// propagation, credit ledger, idempotent jobs, SHA-256 provenance.
import { createHash } from "node:crypto";
export const LANES = ["STORY","CHARACTER_WORLD","VISUAL_KEYFRAME","MOTION_VIDEO","AUDIO","EDITORIAL_TRANSITION","POST_MASTER","RELEASE_ARCHIVE","RIGHTS_CONSENT_SAFETY","DATA_PROVENANCE_CREDIT","SCHEDULE_BUDGET_RESOURCES","QC_GATES_APPROVAL"];
export const GATE_ORDER = ["G1","G2","GC","G3","G4","G5","G6","G7"];
export const predecessors = (g) => GATE_ORDER.slice(0, GATE_ORDER.indexOf(g));

export function canGenerate(gate, passed, cards, characters = []) {
  const blockers = predecessors(gate).filter(p => !passed.has(p)).map(p => `Gate ${p} must pass before ${gate}`);
  for (const c of cards) if (c.gate === gate && c.clearance !== "CLEARED")
    blockers.push(`Card '${c.title}' (${c.id}) at ${gate} is not cleared (clearance=${c.clearance})`);
  if (gate === "GC") for (const ch of characters) {
    if (!ch.locked) blockers.push(`Character '${ch.name}' (${ch.id}) is not locked`);
    if (ch.consentStatus !== "CLEARED") blockers.push(`Character '${ch.name}' (${ch.id}) consent is not cleared (consent=${ch.consentStatus})`);
  }
  return { allowed: blockers.length === 0, blockers };
}
export function wipViolations(cards, limits) {
  const n = {}; for (const c of cards) if (c.state === "IN_PROGRESS") n[c.lane] = (n[c.lane]||0)+1;
  return Object.keys(n).filter(l => n[l] > (limits[l] ?? Infinity));
}
export function criticalPath(cards) {
  const by = Object.fromEntries(cards.map(c => [c.id, c])); const memo = {};
  const best = (id, seen) => {
    if (memo[id]) return memo[id]; if (seen.has(id) || !by[id]) return [0, []];
    seen = new Set(seen).add(id);
    const opts = (by[id].dependsOn||[]).map(d => best(d, seen));
    const [cost, path] = opts.sort((a,b)=>b[0]-a[0])[0] || [0, []];
    return memo[id] = [cost + (by[id].estimateCredits||0), [...path, id]];
  };
  return cards.map(c => best(c.id, new Set())).sort((a,b)=>b[0]-a[0])[0]?.[1] || [];
}
export function staleDependents(changedId, cards) {
  const dep = {}; for (const c of cards) for (const d of c.dependsOn||[]) (dep[d] ||= []).push(c.id);
  const out = new Set(), stack = [changedId];
  while (stack.length) for (const n of dep[stack.pop()] || []) if (!out.has(n)) { out.add(n); stack.push(n); }
  return out;
}
export const creditBalance = (events) => events.reduce((s,e)=> s + (e.kind==="spend" ? -e.amountCredits : e.amountCredits), 0);
export class JobQueue { // idempotency: same key never double-submits/charges
  constructor(){ this.byKey = new Map(); }
  submit(job){ if (this.byKey.has(job.idempotencyKey)) return { job: this.byKey.get(job.idempotencyKey), duplicate: true };
    const j = { ...job, status: "QUEUED" }; this.byKey.set(job.idempotencyKey, j); return { job: j, duplicate: false }; }
}
export const sha256 = (s) => createHash("sha256").update(s).digest("hex");
export function provenanceManifest(assets){
  return assets.map(a => ({ id:a.id, kind:a.kind, sha256:a.sha256, model:a.model, promptHash:a.promptHash, creator:a.creator, clearance:a.clearance }));
}
