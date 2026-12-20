<!-- IMPL-REVIEW-REPORT -->

# Implementation Review: Głośnik polecenia w widoku gry (GitHub 683)

- **Plan**: context/changes/gh683-glosnik-polecenia/plan.md
- **Scope**: Phase 3 of 3
- **Reviewed phases**: 3
- **Date**: 2026-12-20
- **Verdict**: NEEDS ATTENTION
- **Findings**: 0 critical, 3 warnings, 4 observations

## Verdicts

| Dimension           | Verdict |
| ------------------- | ------- |
| Plan Adherence      | PASS    |
| Scope Discipline    | PASS    |
| Safety & Quality    | WARNING |
| Architecture        | PASS    |
| Pattern Consistency | WARNING |
| Success Criteria    | WARNING |

Plan drift: every planned edit in commit 114de251 matches the plan. Every claim the docs make about the speaker (44 px, its place in portrait and landscape, when reading stops, which voice is picked, no button without a Polish voice) and every sentence in the PRD table matches the code. Gate: `npx prettier --check` on all 6 docs passes.

## Findings

### F1 — Data rules still say settings never leave the device

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Safety & Quality
- **Location**: context/foundation/prd.md:1132, context/foundation/prd.md:1769 (OQ 26), AGENTS.md:7
- **Detail**: The NFR at prd.md:1133 admits that the sentence sent to a network voice can reveal the card's level and mode. Three other places say the opposite:
  - prd.md:1132 says card settings "nie opuszczają urządzenia; aplikacja nie przekazuje ich nikomu".
  - OQ 26 says the sentence goes out "bez profilu i ustawień".
  - AGENTS.md:7 says "card settings are never sent anywhere. The one third party is Cloudflare Web Analytics". The speaker bullet on line 8 is the exception, but line 7 does not point to it.
- **Fix**: Add a pointer to the exception at prd.md:1132 and AGENTS.md:7, and change OQ 26 to "bez profilu; zdanie może zdradzić poziom i tryb".
  - Strength: The rule, its exception and the closed question then agree, and no agent will read line 7 as forbidding the speaker.
  - Tradeoff: Edits a hard rule in AGENTS.md, which needs your yes.
  - Confidence: HIGH — the contradiction is right there in the text.
  - Blind spot: None significant.
- **Decision**: FIXED

### F2 — OQ 26 closed in the wrong format

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/foundation/prd.md:1769, context/archive/prd-closed-open-questions.md
- **Detail**: Every other closed question (2–4, 27–32) has a one-line entry in the PRD: "~~…~~ — Zamknięte RRRR-MM-DD; pełna treść i uzasadnienie: `context/archive/prd-closed-open-questions.md` (pytanie N)". Its full text and a "Wcześniej: Owner… Block…" line live in the archive. OQ 26 has its decision text written out in the PRD, the archive has no `### 26.` entry, and the old Owner/Block line is lost.
- **Fix**: Cut OQ 26 down to the one-line entry, and add `### 26.` to the archive with the decision and "Wcześniej: Owner: user (kierunek), team (prywatność). Block: no; poza M-8".
- **Decision**: FIXED

### F3 — Risk 25 belongs to no rollout phase

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: context/foundation/test-plan.md:119
- **Detail**: Risk 25 is in the §2 table and in Risk Response Guidance. The §3 phase table still gives row 17 as "Ryzyka 22–24" with status `complete`, so no phase covers risk 25.
- **Fix**: Change row 17 to "Ryzyka 22–25" and add GitHub 683 and this change folder to it.
- **Decision**: FIXED

### F4 — Release step expects a result that no rule promises

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: .github/PULL_REQUEST_TEMPLATE/release.md:21
- **Detail**: The step ends "…a wyciszony iPhone zostaje cichy", which treats silence as the pass condition. The plan (plan.md:282) only asks to note what a silenced iPhone does, and the PRD has no rule about it. Nobody has checked it on a device yet.
- **Fix**: Change it to "zanotuj, czy wyciszony iPhone milczy".
- **Decision**: FIXED

### F5 — The speaker has no functional requirement

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/foundation/prd.md (FR „Karty na ekranie”, FR-053–FR-063)
- **Detail**: Each on-screen card has its own FR. The speaker covers all of them, but it appears only in the US-43 criteria (prd.md:775) and in Business Logic (prd.md:1644).
- **Fix**: Add FR-064: a speaker on every on-screen card that reads only on a tap, only in a Polish voice, with no button when there is no Polish voice.
- **Decision**: FIXED

### F6 — The Kodowanie Zapisz row writes out sentences that live in code

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/foundation/prd.md (BL „Karty na ekranie”, the sentence table)
- **Detail**: In Zapisz the speaker reads the paper instruction. The row still writes both level sentences out in full, a second copy that can go stale when the paper instruction changes. The other "the same as the paper" rows only say that.
- **Fix**: Write "to samo zdanie co polecenie na kartce" in that row.
- **Decision**: FIXED

### F7 — Small wording gaps

- **Severity**: 💬 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Pattern Consistency
- **Location**: context/foundation/prd.md:1667, context/foundation/prd.md:1133 and 1644, context/domain/glossary.md:148
- **Detail**:
  - prd.md:1667: the list "(stuka znak zamiast go pisać, przeciąga obrazki, prowadzi drogę palcem)" reads as complete, but it leaves out "Który nie pasuje" (tap a picture instead of circling it).
  - prd.md:1133 and 1644: "najpierw ten z urządzenia" relies on the browser's `localService` flag, which nobody has checked on a real device.
  - glossary.md:148: the "Widok gry" row says "bez tekstu do czytania" and does not mention the speaker.
- **Fix**:
  - Add the "Który nie pasuje" case to the list at prd.md:1667.
  - Write "głos, który przeglądarka podaje jako lokalny" at prd.md:1133 and 1644.
  - Mention the speaker in the "Widok gry" row.
- **Decision**: FIXED

## Triage

All seven findings fixed on 2026-12-20:

- F1: pointer to the speaker exception at prd.md (NFR on profile data) and AGENTS.md (first hard rule); the archived OQ 26 says "bez profilu; zdanie może zdradzić poziom i tryb karty".
- F2: OQ 26 is a one-line entry in the PRD; full text and "Wcześniej:" moved to `context/archive/prd-closed-open-questions.md` (pytanie 26).
- F3: row 17 of the §3 phase table covers risks 22–25, with GitHub 683 and this change folder.
- F4: the release step says "zanotuj, czy wyciszony iPhone milczy".
- F5: FR-064 (should-have) added to the "Karty na ekranie" FRs.
- F6: the Kodowanie Zapisz row points to the paper instruction.
- F7: "Który nie pasuje" case in the list, "głos, który przeglądarka podaje jako lokalny" in the NFR and BL, speaker mentioned in the glossary row "Widok gry".
