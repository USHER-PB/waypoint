# Reasoning log — the questions we'll be asked, and why the answers are what they are

This file exists so that when a reviewer, a clinic director, an investor or an interviewer asks
one of these questions, the answer is already thought through — and so that we don't
accidentally contradict a decision we made months ago.

Each entry: **the answer**, **the reasoning behind it**, and **the one sentence to say out loud**.

---

## 1. What is Waypoint, in one sentence?

**Answer.** Patients describe their symptoms; Waypoint tells them which hospital **service**
they need, how **urgent** it is, and which facilities can actually see them — then they book.

**Reasoning.** The failure we're fixing is not "no access to doctors at a distance". It's
"patient doesn't know which door to walk through, travels, queues, gets redirected, queues
again." That failure is present even when internet is bad, which is why text works.

**Say it as:** *"It's a wayfinder for hospitals — it gets you to the right department the first
time, instead of the second."*

---

## 2. Will it actually help? Is the pain real?

**Answer.** Yes, and it's measurable. Cameroon has **0.136 doctors per 1,000 people** against a
WHO minimum of **1.0** — roughly one doctor for 7,350 people. That is a structural shortage,
not a perception problem.

**Reasoning.** The pain is real; the question is whether *this shape of product* addresses it.
It does, because it attacks the part of the journey that wastes capacity — mis-routing and
no-shows — without consuming scarce clinician time.

**Honest caveat:** the *problem* being real does not make *our product* the winning answer. It
makes it a reasonable bet, not a guaranteed one.

**Say it as:** *"The shortage is real and documented. Whether we're the right fix is what the
pilot is for."*

---

## 3. Why triage, instead of online consultation like everyone else?

**Answer.** Because with one doctor per 7,350 people, **anything that spends doctor minutes per
patient cannot scale.** Triage spends zero.

**Reasoning.** There are three ways to build in this space:
- *Consultation-first* (Waspito's model) — consumes doctor time per patient, competes head-on
  with a funded incumbent from 2020.
- *Booking-only* — a calendar; solves nothing the patient couldn't solve with a phone call.
- *Triage-first* — needs no doctor per patient, no hospital partnership to launch, and it
  **feeds** booking rather than competing with it.

**Say it as:** *"We don't put a doctor in front of every patient. We make sure every patient
reaches the right doctor."*

---

## 4. Why will you never name a disease?

**Answer.** Because naming a disease is diagnosis: it's a legal liability, it requires clinical
authority we don't have, and one wrong guess destroys trust permanently.

**Reasoning.** The patient doesn't need a disease name to act. They need to know **where to go**.
A service + an urgency level is enough to act on, and it is honest about what we actually know.
Naming a disease also creates the expectation of treatment advice, which we must never give.

**Say it as:** *"We tell you which department to go to. We never tell you what you have — that's
the doctor's job, and pretending otherwise is how health apps hurt people."*

---

## 5. Why no video consultations?

**Answer.** Because video excludes the people who need it most.

**Reasoning.** Internet penetration is **41.9%** — **17.1M people offline**. Median fixed
connection is **9.48 Mbps** and *falling* (-8.3% YoY); half the country is below that, and mobile
is usually worse. The rural patient with the longest journey to a hospital is the same patient
with the worst connection. A video-first product therefore serves urban users who already have
options — solving the problem for the people who had it least.

**Say it as:** *"Text works on 2G. Video works for the people who are already close to a
hospital."*

---

## 6. Why don't you store medical records?

**Answer.** Because we don't need to, and not storing them removes an entire class of failure.

**Reasoning.** Storing diagnoses would require encryption, key management, access control,
retention policy, breach response and compliance. FlowMed implemented AES-256-GCM and still had
a broken key derivation (`padEnd`/`slice` on the key, no length check, silent truncation). That
is the bug class you inherit the moment you store PHI. We hold a symptom description and a
routing decision, nothing more.

**Say it as:** *"The safest medical record is the one we never collected."*

---

## 7. Why rules instead of letting the AI decide?

**Answer.** The model converts language; the rules make the decision. It never decides.

**Reasoning.** Four reasons, in order of importance:
1. **Auditability** — "why cardiology?" is answered by rule IDs in `Triage.rulesFired`, not a
   shrug about model behaviour.
2. **Safety** — a model cannot invent a new emergency threshold.
3. **Testability** — rules are unit-tested with no LLM in the loop.
4. **Cost and offline** — zero inference cost per decision; cached rules work with no network.

**Say it as:** *"The AI is a translator. The clinical logic is a database row you can read,
diff, review and roll back."*

---

## 8. What happens if someone is having a heart attack?

**Answer.** A red-flag rule fires, the booking flow never starts, and they get one screen: **go
to the nearest emergency department now**, plus a call button.

**Reasoning.** This is the highest-value path in the product. In a system where people delay
care until it is fatal, "go now" outperforms every booking feature combined. The screen is
terminal by design — no navigation, no advertising, no "continue anyway" — because a paywall or
a distraction at that moment is indefensible.

**Say it as:** *"The emergency screen can't be bought, can't be dismissed, and can't be
monetised."*

---

## 9. Who pays? At what point does the patient pay?

**Answer.** **The patient never pays.** Not for triage, not for booking, not at any level.

**Reasoning.** Two-thirds of adults are unbanked. Adding a payment step at the moment someone is
worried about a sick child is how you lose them. The facility is the **customer**; the patient is
the **user**.

**Say it as:** *"Free for patients, always. We sell to clinics, not to sick people."*

---

## 10. So the clinic pays for every booking made through the app?

**Answer.** No — the clinic pays for **attended** bookings, or a monthly subscription. Never for
bookings.

**Reasoning.** If we charged per booking, the clinic would pay for no-shows it cannot control,
resent it, and cancel within two weeks. `Appointment.attendedAt` is the billable event, which
makes our revenue and their goal the same thing: a patient through the door.

**Say it as:** *"We get paid when a patient actually shows up. Same incentive as the clinic."*

---

## 11. Why a subscription instead of a commission per patient?

**Answer.** Preferred: subscription. Commission per patient referred risks being read as
fee-splitting or inducement.

**Reasoning.** Paying a third party *per patient referred* creates an incentive to over-refer,
which medical regulation treats as a kickback in many jurisdictions. Cameroon's specific position
is unverified — we choose the safer structure rather than test it. A subscription pays for a
tool, not for bodies.

**Say it as:** *"We sell software. We don't take a cut of healthcare."*

---

## 12. Will the government approve it? Will hospitals?

**Answer.** You don't need approval — you need adoption. Nothing in scope is a regulated
activity: no diagnosis, no prescription, no records, no consultation.

**Reasoning.** Approval would only become relevant if we crossed into telemedicine, prescribing,
or storing health data. We deliberately don't. What we *do* need is hospital cooperation, and for
public hospitals that means ministry-level agreement — slow, and not in the v1 critical path.

**Say it as:** *"There's nothing to approve, because we don't practise medicine. There is
something to adopt, and that's a commercial conversation, one clinic at a time."*

---

## 13. What does a hospital actually gain?

**Answer.** Five things, in order of value:

1. **Pre-visit summary** — the doctor stops spending the first 3–5 minutes re-extracting history.
2. **Reminders** — fewer no-shows.
3. **Digital scheduling** — replaces paper/WhatsApp, kills double-bookings.
4. **Correct routing** — fewer wrong-service arrivals eating staff time.
5. **Their own data** — peak hours, no-show rate, demand by service.

**Reasoning.** #1 is the most defensible: at one doctor per 7,350 people, reclaiming four minutes
per consultation is real capacity. #2 is the easiest to prove in a two-week pilot.

**Say it as:** *"Four minutes back per consultation, and fewer empty slots."*

---

## 14. Why private clinics and not public hospitals first?

**Answer.** Because a crowded public hospital does not need more patients.

**Reasoning.** Cameroon is 7× short of doctors, so public facilities are overloaded, not empty.
Pitching "we'll fill your slots" earns the correct reply: *"My slots are full."* Private clinics
compete for patients, have idle capacity, and a director who can sign without the ministry. They
are the only segment with both the problem and the budget.

**Say it as:** *"Public hospitals need more doctors. Private clinics need more patients. We help
the second group first."*

---

## 15. Aren't you competing with Waspito?

**Answer.** Adjacent, not head-on. Waspito does teleconsultation; we do routing.

**Reasoning.** Waspito is Cameroonian, founded 2020, raised **$2.7M in March 2022**, operates in
Cameroon and Côte d'Ivoire, and offers online consultation plus appointment booking plus labs and
pharmacies. Building "online consultation + booking" today means competing with a funded
incumbent six years in. Triage-before-booking is a different wedge, and it does not require us to
win a doctor-supply race.

**Say it as:** *"They connect you to a doctor. We make sure you reach the right one — and we'd
happily route into them."*

---

## 16. Why a new repo instead of continuing FlowMed?

**Answer.** Because the thesis changed, and the old repo is worth more intact than deleted.

**Reasoning.** FlowMed was a 5-tier provider marketplace with supervision workflows, encrypted
diagnoses, and real-time queues — 198 files, 11 models, and a broken encryption key derivation.
The pivot to triage-and-routing removes most of that surface. Keeping FlowMed as a separate
artifact means we can point at the evaluation ("I built A, assessed the market, rebuilt as B"),
which is a stronger story than either repo alone. Deleting history destroys that evidence.

**Say it as:** *"I didn't abandon it — I kept it as the evidence for why the second version is
shaped the way it is."*

---

## 17. Why the name Waypoint?

**Answer.** "Hospital wayfinding" is the professional term for the exact problem we solve —
patients getting lost inside a hospital system.

**Reasoning.** We're not inventing a metaphor; we're naming a known discipline. It's English,
pronounceable in French, and it needs no tagline to be understood. Earlier candidates (Sanaga,
Moyo, Salama) were either geographic or required translation.

**Say it as:** *"Hospitals employ people to solve 'patients can't find the right department'.
This is that, as software."*

---

## 18. Why English, for a French-speaking market?

**Answer.** English for the product and repo; French for the interface. Both ship.

**Reasoning.** Cameroon is bilingual, and roughly 80% of the country is francophone — so the
*interface* must lead in French. But the repo, docs and brand are English because that is the
language of the market we want the work to be legible in. `next-intl` carries both; local
phrasing (including Camfranglais and pidgin) lives in `Symptom.synonyms`, not in UI strings.

**Say it as:** *"French for the user, English for the industry."*

---

## Phase 1 decisions — closed 2026-11-18

All three are decided, so Phase 1 may start. The options and reasoning are kept below so the
log shows *what was rejected*, not just what won. When a decision is later revisited, add a new
row to the resolved table rather than rewriting history.

| # | Question | Status | Decision |
|---|---|---|---|
| Q1 | First city: Douala or Yaoundé? | ✅ decided 2026-11-18 | **Douala** |
| Q2 | Real facility data or clearly-marked sample data? | ✅ decided 2026-11-18 | **Sample, labelled loudly** |
| Q3 | Deterministic extractor first, or LLM from day one? | ✅ decided 2026-11-18 | **LLM from day one**, behind an extractor interface |

---

### Q1 — Which city do we launch in: Douala or Yaoundé?

**Options**
- **Douala** — more private clinics, more likely to have someone who can decide in a meeting,
  and the commercial segment we actually sell to (see §17 / D14).
- **Yaoundé** — the big public referral hospitals, but those are ministry-controlled and slow,
  and a crowded public hospital does not need more patients.

**Recommendation: Douala.** The choice follows the customer, not the map. Private clinics in
Douala are the only segment with both the problem and the budget.

**Decision (2026-11-18): Douala.** Accepted as recommended. Yaoundé's public referral hospitals
stay out of the v1 critical path (D14).

---

### Q2 — Real facilities, or clearly-marked sample data?

**Options**
- **Real data** — 5–6 actual facilities with service lists, phone numbers and opening hours.
  Makes the demo credible immediately.
- **Sample data** — six plausible Douala clinics, with a loud `SAMPLE DATA` banner in the seed
  file, `lastVerifiedAt` set to `null`, and the UI showing "unverified" so it is never mistaken
  for real. Slower to impress, impossible to misrepresent.

**Recommendation: sample data for Phase 1**, labelled loudly, then swap in real facilities once
we've spoken to at least one clinic. Seeding real data we haven't verified is worse than seeding
obviously-fake data — one wrong phone number in a health app is a serious failure.

**Decision (2026-11-18): sample data for Phase 1.** Accepted as recommended. Six plausible
Douala facilities, a `SAMPLE DATA` banner at the top of the seed file, `lastVerifiedAt = null`
on every row, and the UI renders "unverified — call to confirm" wherever a phone number or
opening-hours claim appears. Real facilities replace these only after a clinic conversation.

---

### Q3 — Deterministic extractor first, or LLM from day one?

**Options**
- **Deterministic extractor** — keyword and synonym matching against `Symptom.synonyms`, handling
  French, English and local phrasing. No API key, no network, zero inference cost, fully
  unit-testable, works offline.
- **LLM from day one** — better on free-form phrasing, but needs a key, a provider, network
  access, non-deterministic tests, and adds a failure mode in exactly the conditions our users
  are in (poor connectivity).

**Recommendation: deterministic first.** It matches the architecture's own logic (D2: rules
decide, language only gets translated), it means the repo runs for anyone who clones it with no
credentials, and the LLM can be added later as an enhancement *only* for phrasing the extractor
misses.

**Decision (2026-11-18): LLM from day one — recommendation overruled.** The extractor is the
LLM, because free-form phrasing ("la lumière me fait mal aux yeux", Camfranglais, typos) is the
case the product must handle on day one, and a keyword table fails silently on exactly the
patients least likely to phrase things canonically.

The accepted risks from the option above are mitigated rather than ignored:

1. **No key needed to clone** → `Extractor` is an interface. `LlmExtractor` reads an
   OpenAI-compatible endpoint from `LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL`; `StubExtractor`
   backs the test suite and local demos. No provider SDK, so any endpoint (OpenAI, Groq,
   DeepSeek, OpenRouter, local Ollama) works unchanged.
2. **Non-deterministic tests** → tests run against recorded JSON fixtures through the interface.
   The LLM is never called in CI. Determinism is *the tests'* property, not the provider's.
3. **Network failure in the field** → extraction failure is a handled state, never a crash:
   return a "couldn't read that, try rephrasing" retry, then fall back to keyword matching over
   `Symptom.synonyms`. Because D2 stands, the *decision* path still needs no network at all —
   only the first step does.
4. **Cost** → extraction is one call per triage at temperature 0 with a strict schema; red-flag
   and routing decisions cost nothing, as designed.

**What this does not change:** the LLM still never decides service or urgency. Q3 chose the
extraction mechanism; D2 chose where the authority sits.

---

## Resolved questions

| # | Question | Decision | Date | Why |
|---|---|---|---|---|
| Q1 | First city: Douala or Yaoundé? | Douala | 2026-11-18 | Follows the customer, not the map (D14) — private clinics in Douala have the problem and the budget |
| Q2 | Real facility data or sample data? | Sample, loudly labelled, `lastVerifiedAt = null` | 2026-11-18 | Unverified real data is worse than honest fake data; one wrong phone number is a serious failure |
| Q3 | Deterministic extractor or LLM from day one? | LLM from day one, behind `Extractor` interface | 2026-11-18 | Free-form phrasing is the day-one case; provider-agnostic interface + fixtures + keyword fallback contain the risks |

---

## Changelog

| Date | Change |
|---|---|
| 2026-11-17 | Initial log — 18 questions covering scope, safety, monetisation, adoption and positioning |
| 2026-11-17 | Added open questions Q1–Q3 blocking Phase 1 |
| 2026-11-18 | Q1–Q3 decided (Douala · sample data · LLM from day one); Phase 1 unblocked |
