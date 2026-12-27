# AI Movie Producer — Runnable Core Demo

**Author:** David Charles Bourassa · **Owner:** Quantum Concepts LLC, Santa Fe, New Mexico
See [AUTHORSHIP.md](AUTHORSHIP.md) and [LICENSE](LICENSE) (all rights reserved, portfolio review only).

An AI film-production board where generation is **gate-controlled**: work moves
through 12 production lanes and a strict gate chain
`G1 -> G2 -> GC -> G3 -> G4 -> G5 -> G6 -> G7`, where **GC is the
character/consent gate** — no character generation until the identity sheet is
locked and consent is CLEARED.

## Honest stage — read this first

The full product is an Android app (Kotlin/Jetpack Compose, package
`com.quantumconcepts.aimovieproducer`): 60 files, 34 Kotlin files, pure-Kotlin
domain core + Compose UI screens + 8 JUnit test files, a 133-item catalog, and
22 checkable playbooks. **The Android app itself remains uncompiled: no JDK,
Android SDK, Kotlin compiler, or Gradle exists in this build environment, and
the tree is also missing its Gradle scaffold, AndroidManifest, and two screens
(Copilot M11, Integrations M12) that the UI root references.** No APK/AAB exists
and none is claimed. A Python mirror-verification harness in the source tree
reported 51 passes / 0 failures (2026-12-21); the Kotlin tests ship for Android
Studio / CI.

What runs here is a **zero-dependency Node mirror of the Kotlin domain core**
(`domain/Models.kt`, `Gates.kt`, `BoardEngine.kt`, `Credits.kt`, `Jobs.kt`,
`Provenance.kt`), so a reviewer can execute the actual pipeline logic today.

## Architecture (core logic demonstrated)

- **Gate engine** — predecessor chain + per-card clearance + GC lock/consent rule
- **Board engine** — 12 lanes, WIP limits, critical path, stale propagation
- **Credit ledger** — spend subtracts, earnings add
- **Jobs** — idempotency keys: a retry never double-submits or double-charges
- **Provenance** — SHA-256 content/prompt hashes, model, creator, clearance

## Quickstart (Node >= 20, zero dependencies)

```bash
node src/demo.mjs   # synthetic sample project through the gates
node --test         # 17 tests, 17 pass, 0 fail (verified 2026-12-27)
```

## Demo output (actual, captured 2026-12-27)

```
Gate GC before consent lock: {
  allowed: false,
  blockers: [
    "Card 'Hero shot generation' (hero-shot) at GC is not cleared (clearance=PENDING)",
    "Character 'Wren (fictional)' (wren) is not locked",
    "Character 'Wren (fictional)' (wren) consent is not cleared (consent=PENDING)"
  ]
}
Gate GC after lock+clearance: { allowed: true, blockers: [] }
Gate G6 skipping chain: [
  'Gate G2 must pass before G6',
  'Gate GC must pass before G6',
  'Gate G3 must pass before G6',
  'Gate G4 must pass before G6',
  'Gate G5 must pass before G6',
  "Card 'Master render' (master) at G6 is not cleared (clearance=UNCLEARED)"
]
Critical path: script -> boards -> hero-shot -> master
Stale if 'script' changes: boards, alt-shot, hero-shot, master
WIP violations (VISUAL_KEYFRAME limit 1): [ 'VISUAL_KEYFRAME' ]
Credit balance: 67
Job submit: {
  job: { id: 'j1', idempotencyKey: 'shot1-attempt1', status: 'QUEUED' },
  duplicate: false
} | retry same key: duplicate — not re-charged
Provenance: [
  {
    id: 'a1',
    kind: 'KEYFRAME',
    sha256: '06c829ccfa1173c4702201b49c18c2b5f769b38ed304d9d4297b358a5f1343e9',
    model: 'demo-model',
    promptHash: 'eb4dfde42b8c3e495a10b46fb51793c5369c4f9821fb3121d4a360e6f9e6d94e',
    creator: 'David Charles Bourassa',
    clearance: 'CLEARED'
  }
]
```

## Next steps to a compiled app

Install JDK + Android SDK, add the Gradle scaffold and AndroidManifest, land
the M11/M12 screens and integrations layer, run the shipped Kotlin tests, then
signing/Play submission (owner account steps). None of that is done yet.
