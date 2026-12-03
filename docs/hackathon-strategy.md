# Changebrief: submission and demo plan

## Lead with Problem 1

Submit the **email-to-artwork revision brief** as the main solution. It has a concrete output judges can compare with the supplied email and artwork: current value, new value, location, reason and evidence. Owner decisions, preservation instructions, dependency review and a finalization gate turn extraction into a usable designer handoff.

Use the **Problem 2 checker as a connected extension**, taking about 20 seconds of the demo. Both workflows share source documents and evidence; a finding can become a reviewed instruction. Avoid presenting two separate unfinished products.

This is a recommendation based on the supplied problem statements and the implemented prototype, not a prediction or guarantee of winning.

## What to demonstrate

1. A changed email genuinely changes the result: change the proposed 600 g to 750 g and rerun. The current PDF value remains 480 g.
2. Exact source evidence opens on the uploaded PDF, with matching coordinates, or on the specification row.
3. Missing nutrition approval or barcode location remains unresolved instead of receiving invented values.
4. The checker finds 23 mg sodium in the artwork versus 25 mg in B52, and identifies the source of both values. The specification is Draft / In Review, so an owner must choose the approved value.
5. The free model runs on the laptop without an API key. Model-derived rows, rule supplements and dependency rules are labelled separately.
6. Reviewer edits reset acceptance, source changes mark results stale, and incomplete work cannot be finalized.

## Under-two-minute recording: target 110 seconds

| Time | Screen / action | Message |
| --- | --- | --- |
| 0–12 s | Workbench and two workflow cards | Packaging revisions arrive as an email, but designers need an exact, reviewable handoff. |
| 12–28 s | Load sample; Workbench → Free local AI → Analyze | Actual organizer PDF/XLSX, Qwen2.5 running locally; prewarm it before recording. |
| 28–48 s | List/cards; open the weight evidence | Show 480 g → 600 g, email quote and highlighted PDF. Point out the origin labels. |
| 48–65 s | Owner questions; attempt Finalize | Nutrition/claims/barcode decisions remain explicit. The blocked handoff is expected behavior. |
| 65–86 s | Artwork checks → Run; sodium evidence | Show the 23 mg / 25 mg discrepancy and both documents. These are editable company demo rules. |
| 86–101 s | Add finding to brief; save; export CSV | One connected workflow, with reviewer decisions and reusable designer output. |
| 101–110 s | Closing statement | Evidence-linked changes, free local AI, explicit uncertainty, and human control. |

Record the actual working app; don't substitute a mock animation or label phrase-rule results as AI output. If inference is slow on the recording machine, warm the model and show an already-completed run with its origin labels. Keep the recording under the portal's stated limit.

## Approach and architecture for reviewers

The browser uses a local Node API. Python/Poppler extracts actual PDF text with page coordinates and XLSX cells. Qwen extracts email intent in structured JSON. Exact quote/value validation and conservative rules create the brief; dependency rules add nutrition and claims questions. A separate, supplied JSON rulebook compares searchable artwork text and source cells. Both workflows share evidence links, local persistence and review history.

The free 1.5B model is practical for a laptop and private inference, with lower accuracy than larger models. The demo uses a hybrid design rather than claiming that the small model independently found every change. Repeated sample runs produced two to four validated model intents; rules supplied the remaining explicit changes and two dependency rows. This is a functional sample result, not an accuracy benchmark.

## Validation evidence and limits

The delivered source includes runnable API, UI interaction and real-model checks. They cover real document ingestion, the seven-row sample, the sodium discrepancy, changed requests, evidence validation, review/edit/save/export behavior, and stale-source handling. The native browser was unavailable, so rendering and visual similarity were not visually verified.

The checker covers searchable text and a bounded spatial join. It does not perform OCR, decode barcodes, validate certification logos or minimum font size, edit the artwork, or establish regulatory compliance. The supplied rulebook is a company demonstration, not verified law. The AI next-step assistant selects from bounded actions and valid evidence IDs; it cannot invent a factual explanation or change a check status. Its suggested action still needs review.

## Organizer information and remaining submission work

The earlier accessible [official challenge page](https://www.hackerearth.com/community/challenges/hackathon/esko-aiforge-3/) described eligibility as final-year NIT Rourkela students in teams of 3–5; you confirmed eligibility and an existing team. It listed a December 3, 2026, 11:59 PM IST prototype deadline, a demo under two minutes, code/source, approach and architecture information. The page could not be fetched again during final implementation, so check the portal for changes before relying on that deadline.

Before submitting, confirm the current portal requirements, detailed judging weights, AI-assistance/IP rules, any required statement selection and the final campus-round schedule. Do not assume registration equals submission. No published weighted rubric was verified here.

The code and instructions are prepared. The team still needs to record the demo, enter team details, attach the source/repository and supporting materials, and submit through its own HackerEarth account. No recording, portal submission, public deployment or organizer communication has been performed by this app build.
