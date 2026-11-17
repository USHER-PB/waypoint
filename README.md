# Waypoint

> **The right department, first time.**

Waypoint helps patients in Cameroon find the right hospital service **before** they travel.

Describe the symptoms in your own words. Waypoint tells you which service you need, how
urgent it is, and which facilities can actually see you — then you book.

Waypoint does not diagnose. It does not prescribe. It does not store medical records.
**It routes.**

---

## Why this exists

| Metric | Cameroon | Benchmark |
|---|---|---|
| Physicians per 1,000 people | **0.136** (2022) | WHO minimum: **1.0** |
| Internet penetration | **41.9%** (12.4M users, Jan 2025) | — |
| Population offline | **58.1%** (17.1M) | — |
| Median fixed download | **9.48 Mbps** (falling) | — |

Two consequences shape the design:

1. **The system is short of doctors, not patients.** Anything that consumes doctor time per
   patient does not scale.
2. **The people with the worst access have the worst connectivity.** Video-first products
   serve the people who need them least.

So Waypoint is **text-first, rules-driven, and offline-capable**.

---

## How it works

```
raw symptoms  →  extract (structured)  →  red-flag check  →  follow-ups  →  route
                                                                              │
                                        service + urgency  ←─────────────────┘
                                                 │
                        facilities with real free slots → booking
```

Every clinical decision is made by **versioned rules in the database**, not by a model.
The language model only converts free text into structured symptoms. That means routing is
auditable, testable, offline-capable, and cannot hallucinate a new emergency threshold.

Each triage records `rulesFired`, so any decision can be traced back to the rules that
produced it.

---

## What it deliberately does not do

| Not built | Why |
|---|---|
| Diagnosis or disease naming | Legal liability; a wrong guess destroys trust permanently |
| Prescriptions | Regulated; outside scope |
| Video consultation | Bandwidth excludes the people who need it most |
| Medical record storage | Removes the entire encryption threat surface |
| Real-time queue | A booked slot makes the queue redundant |

---

## Status

**Early development.** Architecture is defined; implementation is underway.

| Phase | Deliverable | State |
|---|---|---|
| 0 | Architecture | ✅ [ARCHITECTURE.md](./ARCHITECTURE.md) |
| 1 | Scaffold, Prisma schema, seed data | 🔜 next |
| 2 | Triage engine + tests | — |
| 3 | Intake UI (FR/EN) | — |
| 4 | Results + availability | — |
| 5 | Booking | — |
| 6 | Offline, polish | — |

---

## Who pays

**Patients never pay.** Waypoint is free for patients at every level — no fee for triage, no fee
for booking. Revenue comes from facilities, and only on **attended** bookings, never on a cut of
healthcare. Payment never influences which facility we route to.

The facility is the **customer**. The patient is the **user**. They are different people.

---

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — full design, data model, triage engine, decisions
- [docs/REASONING.md](./docs/REASONING.md) — every question we expect to be asked, and the
  reasoning behind each answer

---

## License

MIT — see [LICENSE](./LICENSE).
