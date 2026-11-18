# Waypoint — Architecture

> **The right department, first time.**

---

## 1. What Waypoint is

A patient in Cameroon doesn't know which hospital department treats their problem. They
guess, travel, queue for hours, get redirected to another service, and queue again — or
they stay home until it is too late.

**Waypoint answers three questions before the patient leaves the house:**

1. Which **service** do I need?
2. How **urgent** is it?
3. Where can I **actually be seen** — and when?

That's it. Waypoint does not diagnose, does not prescribe, does not store medical records,
and does not do video calls.

---

## 2. The problem, in numbers

Read this table left to right: the number is the evidence, the last column is the decision it
forced.

| Number | What it means, plainly | What it forced us to decide |
|---|---|---|
| **0.136 doctors per 1,000 people** (2022) | One doctor for roughly **7,350 people**. WHO minimum is 1 per 1,000 — Cameroon is ~7× below it. | **No doctor in the triage loop.** Rules route patients; no clinician minutes are spent per patient. |
| **~7.8 nurses / midwives per 10,000** | About 1 nurse per 1,280 people — roughly 6–7 nurses for every doctor. | **Design for nurse-staffed services**, not doctor-only ones. |
| **41.9% online** (12.4M of 29.5M people, Jan 2025) | **17.1M people have no internet at all.** | **Text-first, not video-first.** |
| **9.48 Mbps median fixed, −8.3% YoY** | The *typical* connection is modest, half the country is below it, and it is getting worse. | **Small payloads, offline cache, no streaming.** |
| **~two-thirds of adults unbanked** | Cards are effectively unusable; mobile money is the only rail. | **No patient payments at all in v1**; mobile money when billing arrives. |

> **A note on sources.** Doctor density comes from WHO / World Bank (2022) and the AHB
> sector overview. Earlier drafts quoted both "0.136 per 1,000" and "1.1 per 10,000" — they
> do not reconcile exactly because they are different vintages, so we keep one figure
> (0.136 per 1,000) and treat the other as corroboration, not conflict. Internet figures:
> DataReportal *Digital 2025: Cameroon*.

Two facts drive every design decision in this document:

1. **The system is short of doctors, not short of patients.** Anything that consumes doctor
   time per patient cannot scale.
2. **The people with the worst access have the worst connectivity.** Video-first products
   serve the people who need them least.

---

## 3. The core loop

```mermaid
flowchart LR
    A["Patient describes<br/>symptoms in their<br/>own words (FR/EN)"] --> B["System extracts<br/>structured symptoms"]
    B --> C{"Red flags?"}
    C -->|yes| D["🔴 EMERGENCY<br/>go now, do not book"]
    C -->|no| E["Ask 1–3 follow-ups"]
    E --> C
    C -->|clear| F["Service + urgency"]
    F --> G["Facilities with<br/>real free slots"]
    G --> H["Book"]
    H --> I["Summary reaches<br/>the provider"]
```

---

## 4. Worked examples

These three cases define the behaviour. Every rule and every screen should be traceable to
one of them.

### 4.1 Routine case — the common path

**Patient types (French):**

> *"J'ai mal à la tête depuis 5 jours, c'est pire le matin, et la lumière me fait mal aux yeux."*

**Step 1 — Extraction** (LLM, structured output):

```json
{
  "symptom": "headache",
  "duration_days": 5,
  "worse_in_morning": true,
  "photophobia": true
}
```

**Step 2 — Red-flag check.** The engine looks for the dangerous combination *headache +
photophobia + fever or neck stiffness* (possible meningitis). Neither fever nor neck
stiffness was stated, so it **cannot clear them**. It asks.

**Step 3 — Follow-up questions** (this is where the product earns its keep):

> *"Do you have a fever? Is your neck stiff? Any recent head injury?"*

**Patient answers:** no, no, no — but 8 hours of screen time daily.

**Step 4 — Re-check.** Clear.

**Step 5 — Route:**

| Field | Value |
|---|---|
| Service | **General Medicine** |
| Urgency | 🟡 **ROUTINE** |
| Target | Seen within 7 days |
| Bring | ID, previous prescriptions, glasses if worn |
| Why | Tension-type headache pattern; no red flags |

**Step 6 — Availability.** Only facilities whose General Medicine service has a real free
slot in the window:

> Hôpital Général — Wed 14:00 · Clinique de la Cathédrale — Thu 09:30

**Step 7 — Book**, and the provider receives:

> *"Headache 5 days, worse in the morning, photophobia, no fever, no neck stiffness,
> screen-heavy, no red flags."*

The doctor starts the consultation already oriented. **This is the difference between a
calendar and a triage product.**

---

### 4.2 Emergency case — the path that saves lives

**Patient types:**

> *"My father is 60, he has chest pain since 30 minutes, he's sweating and the pain goes down his left arm."*

**Step 1 — Extraction:**

```json
{
  "symptom": "chest_pain",
  "duration_min": 30,
  "age": 60,
  "radiation": "left_arm",
  "diaphoresis": true
}
```

**Step 2 — Red flag `RF_CHEST_RAD` fires immediately.** No follow-up questions. No routing.
No booking.

**Step 3 — Output:**

> ## 🔴 This may be a heart attack.
> **Do not wait. Do not book an appointment.**
> Go to the nearest emergency department **now**.
>
> Hôpital Général de Yaoundé — Emergency, open 24/7 — 3.2 km
>
> **[ Call emergency line ]**

**Design rules for this screen:**

- Full screen. No navigation, no footer, no advertising, no "continue anyway".
- The emergency phone number is **configurable per facility**, not hard-coded.
- The screen never appears *after* a booking flow — it short-circuits everything.

In a country where people delay care until it is fatal, this screen is worth more than
every other feature combined.

---

### 4.3 Ambiguous case — where the safety bias shows

**Parent types:**

> *"My 2-year-old has had diarrhoea since yesterday and won't drink."*

**Extraction:**

```json
{ "symptom": "diarrhea", "age_years": 2, "duration_days": 1, "refuses_fluids": true }
```

**Red flag `RF_CHILD_DIARRHEA` fires** — child under 5 + diarrhoea + refusing fluids is a
dehydration risk.

> ## 🔴 Your child may be dehydrated.
> Go to a paediatric emergency service **now**. Do not wait for a booked appointment.
> Nearest: Hôpital Laquintinie — Paediatrics, open 24/7

**Now the same input, minus the refusal:**

> *"My 2-year-old has had diarrhoea since yesterday."*

No red flag. Follow-up asks about fluids, urine output, and alertness. If fluids are being
taken and the child is alert → **🟠 URGENT within 24h, Paediatrics**, not self-care.

**Note the bias:** a mild case of diarrhoea in a 2-year-old is routed as *urgent*, not
*self-care*. That is deliberate — over-referral costs a wasted trip, under-referral costs a
child. **When in doubt, escalate.**

---

## 5. Scope

### Built

| Capability | Detail |
|---|---|
| Symptom intake | Free text, FR + EN, plus local phrasing synonyms |
| Red-flag detection | Deterministic, versioned, clinician-reviewed |
| Service routing | Symptom set → service, with confidence |
| Urgency | 4 levels |
| Availability | Facility + service + real free slot |
| Booking | Slot reservation + confirmation |
| Pre-visit summary | Delivered to the provider |
| Offline | Rules and facility list cached |

### Explicitly not built

| Not built | Why |
|---|---|
| **Diagnosis / disease naming** | Legal liability, and wrong guesses destroy trust permanently |
| **Prescriptions / medication advice** | Regulated; outside our role |
| **Video consultation** | Bandwidth excludes the people who need it most |
| **Medical record storage** | Removes the entire encryption surface — and its whole bug class |
| **Provider tier / supervision system** | Unfocused; unnecessary to route one patient |
| **Real-time queue** | If you have a booked slot, the queue is redundant |
| **Insurance / payments** | Phase 3 at the earliest; mobile money first, cards never |

---

## 6. System architecture

```mermaid
flowchart TB
    subgraph Client["PWA (offline-first)"]
        UI["Intake · Results · Book"]
        SW[("Service worker cache<br/>rules + facilities")]
    end

    subgraph Next["Next.js 14 · App Router"]
        T["POST /api/triage"]
        Q["POST /api/triage/:id/answers"]
        F["GET /api/facilities · /api/slots"]
        B["POST /api/appointments"]
    end

    subgraph Engine["Triage engine (src/lib/triage)"]
        EX["1 · Extract<br/>LLM → JSON"]
        RF["2 · Red-flag rules<br/>deterministic"]
        FU["3 · Follow-up<br/>question sets"]
        RT["4 · Routing rules<br/>deterministic"]
    end

    DB[("PostgreSQL<br/>Prisma")]
    LLM["LLM API<br/>(extraction only)"]

    UI --> T
    SW -.-> UI
    T --> EX --> RF --> FU --> RT
    EX --> LLM
    RF --> DB
    RT --> DB
    F --> DB
    B --> DB
    UI --> F
    UI --> B
```

**The single most important property:** the LLM sits at the *edge* of the engine and only
converts language into structured symptoms. **Every routing decision is made by rules
stored in the database.** That gives us:

- **Auditability** — "why cardiology?" is answered by rule IDs, not a shrug
- **Testability** — rules are unit-testable without an LLM
- **Cost** — zero inference cost for the decision itself
- **Offline** — cached rules work with no network
- **Safety** — an LLM cannot invent a new emergency threshold

---

## 7. Data model

```prisma
model Symptom {
  id          String   @id @default(cuid())
  key         String   @unique        // "headache"
  labelFr     String
  labelEn     String
  synonyms    String[]                // ["mal de tête", "céphalée", "belle me fait mal"]
}

model RedFlagRule {
  id          String   @id @default(cuid())
  code        String                  // "RF_CHEST_RAD"
  name        String
  condition   Json                    // declarative predicate
  severity    Severity                // EMERGENCY | URGENT
  rationale   String
  version     Int      @default(1)
  reviewedBy  String?                 // clinician who signed off
  active      Boolean  @default(true)
}

model DepartmentRule {
  id          String   @id @default(cuid())
  symptomKeys String[]
  serviceId   String
  minMatches  Int      @default(1)
  urgency     Urgency
  confidence  Float    @default(0.8)
  priority    Int      @default(0)
  rationale   String
  active      Boolean  @default(true)
  service     Service  @relation(fields: [serviceId], references: [id])
}

model Service {
  id          String @id @default(cuid())
  code        String @unique          // "GENERAL_MEDICINE"
  nameEn      String
  nameFr      String                  // "Médecine générale" — in CM French: "service"
}

model Facility {
  id          String  @id @default(cuid())
  name        String
  city        String
  district    String?
  lat         Float?
  lng         Float?
  phone       String?
  emergencyLine String?
  emergency24_7 Boolean @default(false)
  services    FacilityService[]
}

model FacilityService {
  id         String   @id @default(cuid())
  facilityId String
  serviceId  String
  capacity   Int      @default(1)
  slots      Slot[]
  facility   Facility @relation(fields: [facilityId], references: [id])
  service    Service  @relation(fields: [serviceId], references: [id])
  @@unique([facilityId, serviceId])
}

model Slot {
  id               String          @id @default(cuid())
  facilityServiceId String
  startsAt         DateTime
  durationMin      Int             @default(30)
  capacity         Int             @default(1)
  booked           Int             @default(0)
  facilityService  FacilityService @relation(fields: [facilityServiceId], references: [id])
  @@index([startsAt])
}

model Triage {
  id          String   @id @default(cuid())
  rawInput    String
  locale      String
  extracted   Json
  followups   Json     @default("[]")
  urgency     Urgency?
  serviceId   String?
  rulesFired  String[] @default([])   // audit trail
  createdAt   DateTime @default(now())
}

model Appointment {
  id         String   @id @default(cuid())
  slotId     String
  triageId   String
  patientId  String
  status     AppointmentStatus @default(CONFIRMED)
  createdAt  DateTime @default(now())
}

enum Urgency           { EMERGENCY URGENT ROUTINE SELF_CARE }
enum Severity          { EMERGENCY URGENT }
enum AppointmentStatus { CONFIRMED CANCELLED COMPLETED NO_SHOW }
```

**`Triage.rulesFired` is the audit trail.** Every routing decision records which rule IDs
produced it. That is how clinicians review the engine, how we debug routing, and how we
answer "why did this patient go to cardiology?".

---

## 8. The triage engine

### 8.1 Pipeline

```
raw text
   │
   ├─ 1. extract()      → LLM, strict JSON schema, temperature 0
   ├─ 2. redFlags()     → rules from DB, short-circuits on match
   ├─ 3. followups()    → question set chosen by missing critical fields
   ├─ 4. recheck()      → red flags again, with new answers
   └─ 5. route()        → DepartmentRule matching → service + urgency
```

**Q3 (2026-11-18): `extract()` is the LLM from day one**, but only behind an `Extractor`
interface. `LlmExtractor` talks to any OpenAI-compatible endpoint
(`LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL`); `StubExtractor` serves tests and demos. Tests
run against recorded JSON fixtures, never the network. If extraction fails (no key, no
connectivity, unparseable output) the triage returns a retry and then falls back to keyword
matching over `Symptom.synonyms` — steps 2–5 never need the network. The LLM is a translator at
the edge; it still has no authority over service or urgency (D2).

### 8.2 Red-flag rules — first ten

| Code | Condition | Fires |
|---|---|---|
| `RF_CHEST_RAD` | chest pain + (radiation or diaphoresis) + age > 45 | 🔴 EMERGENCY |
| `RF_STROKE` | facial droop OR arm weakness OR speech difficulty, onset < 24h | 🔴 EMERGENCY |
| `RF_MENINGITIS` | headache + fever + neck stiffness | 🔴 EMERGENCY |
| `RF_BREATH_REST` | breathless at rest or unable to speak in full sentences | 🔴 EMERGENCY |
| `RF_PREG_BLEED` | pregnant + vaginal bleeding | 🔴 EMERGENCY |
| `RF_CHILD_DIARRHEA` | age < 5 + diarrhoea + (refuses fluids OR lethargic OR no urine 12h) | 🔴 EMERGENCY |
| `RF_ANAPHYLAXIS` | swelling of face/throat + breathing difficulty + recent exposure | 🔴 EMERGENCY |
| `RF_SEVERE_PAIN` | pain rated 9–10 with acute onset | 🟠 URGENT |
| `RF_FEVER_INFANT` | age < 3 months + fever | 🔴 EMERGENCY |
| `RF_HEAD_INJURY` | head injury + (vomiting OR loss of consciousness OR confusion) | 🔴 EMERGENCY |

**Every one of these must be reviewed and signed off by a licensed clinician before it
ships.** The `reviewedBy` field exists for that reason and must be null-checked in
production.

### 8.3 Follow-up questions

Questions are chosen by *what is missing that a rule depends on*. If `RF_MENINGITIS` needs
`fever` and `neck_stiffness` and neither is present, those two questions are asked — and
nothing else. **Maximum three questions per turn**, or people abandon.

### 8.4 Safety bias

Over-referral is cheap. Under-referral is not. The default urgency for any unmatched but
symptomatic case is **ROUTINE with General Medicine**, never `SELF_CARE`. `SELF_CARE` only
applies when no rule matches *and* no red-flag dependency is unknown.

---

## 9. API surface

```
POST /api/triage
  body: { text, locale }
  → { triageId, extracted, followups[], result? }

POST /api/triage/:id/answers
  body: { answers: { fever: false, neck_stiffness: false } }
  → { followups[] | result }

GET  /api/facilities?serviceCode=&city=&urgency=
  → [{ id, name, city, distanceKm?, slotsAvailable, nextSlotAt }]

GET  /api/slots?facilityServiceId=&from=&to=
  → [{ id, startsAt, durationMin, remaining }]

POST /api/appointments
  body: { slotId, triageId, patient: { name, phone, locale } }
  → { appointmentId, facility, service, startsAt, reference }
```

Six endpoints. That is the whole backend.

**Auth:** phone + OTP, JWT in an http-only cookie. Patients have phones, not passwords.
No OAuth, no email verification, no password reset flow.

---

## 10. Frontend

```
src/app/[locale]/
  page.tsx                       landing — one big input
  triage/page.tsx                conversation: question → answer → question
  results/page.tsx               urgency banner + service + facilities
  book/[slotId]/page.tsx         confirmation + reference
  emergency/page.tsx             full screen, nothing else
```

Route groups: `(public)` and `(patient)`. No provider portal in v1 — the provider receives
the summary by SMS/print for now.

**i18n:** `next-intl` **only**. French and English. Local phrasing lives in
`Symptom.synonyms`, not in translation files — *"belle me fait mal"* must map to
`stomach_pain` regardless of UI language.

---

## 11. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 App Router + TypeScript | Proven in FlowMed; SSR keeps the bundle small |
| Database | **PostgreSQL** + Prisma | `jsonb` for `extracted` and `condition`; MySQL JSON is weaker |
| Validation | Zod | Already a strength in FlowMed |
| Styling | Tailwind | Already in FlowMed |
| i18n | **next-intl only** | FlowMed installed four i18n libraries — do not repeat |
| Auth | Phone OTP + JWT cookie | Reality of the market |
| LLM | LLM from day one, OpenAI-compatible endpoint, structured output, temp 0 | Extraction only (Q3); provider-agnostic, so no SDK lock-in |
| Offline | Service worker + PWA manifest | Cache rules + facility list |
| Tests | Vitest + Testing Library | Rules tested without an LLM in the loop |

**Carried over from FlowMed:** Zod validation patterns, Prisma + transactions helper,
pagination helper, structured logging.

**Deliberately dropped:** Socket.io, Redis pub/sub, the AES encryption module, `bcrypt`
native (use `bcryptjs` or `argon2`), provider tiers, audit middleware, invitations.

---

## 12. Decisions and why

| # | Decision | Rationale |
|---|---|---|
| D1 | Never name a disease | Legal exposure, and a wrong guess is unrecoverable trust loss |
| D2 | LLM extracts, rules decide | Auditability, offline operation, zero inference cost on decisions, cannot hallucinate a threshold |
| D3 | No medical record storage | Removes encryption from the threat model entirely — and with it the bug class that FlowMed had |
| D4 | Postgres over MySQL | `jsonb` and array columns are central to the rule engine |
| D5 | No video | Bandwidth data makes video-first a product for the wrong people |
| D6 | Booking is optional to routing | Lets us launch with zero hospital partnerships |
| D7 | Text-only, FR + EN | 41.9% online, 9.48 Mbps median |
| D8 | One i18n library | FlowMed's four caused fragmentation |
| D9 | New repo, FlowMed preserved | Pivot narrative is stronger than deletion |
| D10 | Clinician sign-off required for red flags | The only part that cannot be AI-authored unsupervised |
| D11 | Patients never pay | Charging the constrained party at the moment of need caps reach — and the emergency path must never be paywalled |
| D12 | Invoice on `attendedAt`, never on booking | Aligns revenue with the clinic's own goal; per-booking billing punishes them for no-shows they cannot control |
| D13 | Payment must never influence routing | If money can buy placement, neutrality — the product's only real asset — is gone, and it cannot be restored later |
| D14 | Private clinics first; public sector out of the v1 critical path | Only private clinics have both the problem and the budget; ministry procurement would outlast the runway |

---

## 13. Safety and compliance

1. **Never diagnose. Never prescribe.** Output is service + urgency only.
2. **Every screen carries:** *"Waypoint helps you find the right service. It does not diagnose."*
3. **Emergency screen is terminal** — no other content, no dismiss, no "continue anyway".
4. **All red-flag rules are versioned and clinician-signed.**
5. **Every triage is logged** with `rulesFired`, so routing can be audited retrospectively.
6. **Positioning is navigation, not telemedicine** — no consultation, no prescription, no
   doctor–patient relationship is formed in the app.
7. **No PII in logs.** Phone numbers are stored hashed for lookup, never in plaintext logs.

---

## 14. Build plan

Each phase ends with a review together before moving on.

| Phase | Deliverable | Review point |
|---|---|---|
| **0** | This document | ✅ agree scope and rules |
| **1** | Repo scaffold, Prisma schema, seed data (10 symptoms, 5 services, 6 facilities, slots) | schema review |
| **2** | Triage engine — extraction, red-flag rules, follow-ups, routing + unit tests | rule review |
| **3** | Intake UI — FR/EN, conversational | UX review |
| **4** | Results + facility/slot listing | UX review |
| **5** | Booking + pre-visit summary | flow review |
| **6** | Offline caching, polish, README with competitive positioning | ship |

**Phase 2 is the product.** Everything else is packaging.

---

## 15. MVP cut

| Ship | Skip |
|---|---|
| 10–15 symptom presentations | Long tail |
| 5 services | Full department taxonomy |
| 6 facilities, 1 city (**Douala**) | National coverage |
| FR + EN | Other languages |
| ~40 files | 198 |

---

## 16. Monetisation

> **The patient never pays.** No fee for triage, no fee for booking, no fee at any level of
> the app, ever.

### Who pays whom

| Payment | Payer | Payee | When | Ours? |
|---|---|---|---|---|
| Using Waypoint | Patient | — | — | ❌ free |
| Booking a slot | Patient | — | — | ❌ free |
| **Waypoint fee** | **Facility** | **Waypoint** | monthly | ✅ revenue |
| Consultation fee | Patient | Facility | on arrival | ❌ pre-existing, not ours |

The **facility is the customer**; the **patient is the user**. Different people, different
budgets, different arguments.

### Invoice on attendance, never on booking (D12)

`Appointment.attendedAt` — not `createdAt` — is the billable event.

Charging per booking punishes the clinic for no-shows it cannot control, and turns the
customer into an adversary within a fortnight. Charging on attendance aligns our revenue with
the thing the clinic actually wants: a patient through the door.

```
booking created  → no invoice
booking attended → invoice
```

### Pricing shape

| | Per attended booking | Monthly subscription |
|---|---|---|
| Illustrative | 200–500 XAF / visit | 25,000–75,000 XAF / month |
| Feels like | commission | SaaS |
| Legal profile | ⚠️ readable as fee-splitting / inducement | ✅ low |
| Predictability | volatile | stable |

**Preferred: subscription.** Paying a third party *per patient referred* creates an incentive
to over-refer, which is why medical regulation treats it as a kickback in many jurisdictions.
Cameroon's specific position is unverified — we choose the safer structure rather than test it.

### The non-negotiable (D13)

**Payment must never influence routing.** Ranking is distance + availability + service match.
No paid placement, no preferred partner, no sponsored clinic — not now, not later.

Neutrality is this product's only real asset. It is one sponsorship deal away from being
worthless, and unlike a bug it cannot be fixed later.

### What v1 builds

Nothing. No payments, no billing, no invoices. Only the seam:

- `Appointment.attendedAt` nullable from day one
- ranking implemented as a **pure function**, so "no paid boost" is structurally provable
- README states the model in one line

---

## 17. Adoption and value — why anyone says yes

### What facilities actually lack

1. **Digital scheduling.** Paper or WhatsApp. Double bookings, invisible daily load, slots
   lost silently.
2. **Reminders.** A no-show is lost revenue *and* lost doctor time. An SMS at 24h and 2h is
   the cheapest fix in the entire system.
3. **Pre-visit information.** The doctor spends the first 3–5 minutes of every consultation
   re-extracting history. At one doctor per ~7,350 people, reclaiming four minutes per
   consultation is real capacity — **this is the most defensible value in the product.**
4. **Correct routing.** A wrong-service arrival consumes a slot, gets redirected, and
   re-queues. The gain is staff time, not money.
5. **Their own data.** Peak hours, no-show rate, demand by service. Most clinics have never
   seen these numbers.

### The segment split (D14)

| | Public hospital | Private clinic |
|---|---|---|
| Real problem | Too many patients, **wrong** ones | Too few patients, empty slots |
| Value sold | Less wasted staff time | Filled slots |
| Can they pay? | Unlikely | ✅ yes |
| Can they sign? | Ministry-level, slow | Director decides in a meeting |

**Private clinics in Douala first.** Not because they are easier technically — because they
are the only segment with both the problem and the budget.

The uncomfortable truth: a crowded public hospital does **not** need more patients. Cameroon
is 7× short of doctors, so public facilities are overloaded, not empty. Pitching "we'll fill
your slots" to them earns the correct reply: *"My slots are full. I need more doctors, not
more bookings."*

### Government position

Cameroon's **National Digital Health Strategic Plan 2026–2030** (following 2020–2024)
prioritises digital health and publicly acknowledges gaps in telemedicine legislation. A
navigation-and-booking product sits comfortably inside that direction.

Policy alignment does **not** grant permission to integrate with a public hospital. That still
requires a ministry-level agreement, and it will outlast a small team's runway. So the public
sector is **not in the v1 critical path** — prove the numbers at private clinics, then arrive
with evidence instead of a request.

### The one-sentence pitch

> *"Your doctor stops spending the first four minutes of every consultation asking questions
> the patient already answered — and you stop losing slots to no-shows."*

Not "digital transformation". Not "AI triage". Two numbers: **minutes per consultation**, and
**slots recovered per week**.

---

## 18. Risks

| Risk | Mitigation |
|---|---|
| Missed red flag harms a patient | Clinician sign-off, bias to escalate, full triage logging |
| Wrong routing erodes trust | Show confidence; always offer "not sure? choose General Medicine" |
| Facility data goes stale | `lastVerifiedAt` on Facility, weekly manual refresh, shown in UI |
| Regulatory pushback | Navigation positioning; no diagnosis, no prescription, no record storage |
| Adjacent to Waspito | Different wedge — they consult, we route |
| Over-scoping again | Section 5 is a contract. Anything not listed there is a new decision, not a creep |

---

*Document version 1.0 — Waypoint. Supersedes FlowMed's architecture (retained separately
as a portfolio artifact).*
