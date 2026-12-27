import { canGenerate, criticalPath, staleDependents, wipViolations, creditBalance, JobQueue, sha256, provenanceManifest } from "./pipeline.mjs";
// Synthetic sample project — no real production data.
const cards = [
  { id:"script", lane:"STORY", title:"Locked script", state:"DONE", gate:"G1", clearance:"CLEARED", dependsOn:[], estimateCredits:5 },
  { id:"boards", lane:"VISUAL_KEYFRAME", title:"Storyboard panels", state:"IN_PROGRESS", gate:"G2", clearance:"CLEARED", dependsOn:["script"], estimateCredits:10 },
  { id:"hero-shot", lane:"MOTION_VIDEO", title:"Hero shot generation", state:"READY", gate:"GC", clearance:"PENDING", dependsOn:["boards"], estimateCredits:20 },
  { id:"alt-shot", lane:"VISUAL_KEYFRAME", title:"Alt keyframe", state:"IN_PROGRESS", gate:"G2", clearance:"CLEARED", dependsOn:["script"], estimateCredits:3 },
  { id:"master", lane:"POST_MASTER", title:"Master render", state:"BACKLOG", gate:"G6", clearance:"UNCLEARED", dependsOn:["hero-shot"], estimateCredits:7 },
];
const characters = [{ id:"wren", name:"Wren (fictional)", locked:false, consentStatus:"PENDING" }];
console.log("Gate GC before consent lock:", canGenerate("GC", new Set(["G1","G2"]), cards, characters));
characters[0].locked = true; characters[0].consentStatus = "CLEARED";
cards.find(c=>c.id==="hero-shot").clearance = "CLEARED";
console.log("Gate GC after lock+clearance:", canGenerate("GC", new Set(["G1","G2"]), cards, characters));
console.log("Gate G6 skipping chain:", canGenerate("G6", new Set(["G1"]), cards).blockers);
console.log("Critical path:", criticalPath(cards).join(" -> "));
console.log("Stale if 'script' changes:", [...staleDependents("script", cards)].join(", "));
console.log("WIP violations (VISUAL_KEYFRAME limit 1):", wipViolations(cards, { VISUAL_KEYFRAME: 1 }));
console.log("Credit balance:", creditBalance([{kind:"purchase",amountCredits:100},{kind:"spend",amountCredits:35},{kind:"like",amountCredits:2}]));
const q = new JobQueue();
console.log("Job submit:", q.submit({id:"j1",idempotencyKey:"shot1-attempt1"}), "| retry same key:", q.submit({id:"j1b",idempotencyKey:"shot1-attempt1"}).duplicate ? "duplicate — not re-charged" : "ERROR");
console.log("Provenance:", provenanceManifest([{id:"a1",kind:"KEYFRAME",sha256:sha256("synthetic-frame-bytes"),model:"demo-model",promptHash:sha256("demo prompt"),creator:"David Charles Bourassa",clearance:"CLEARED"}]));
