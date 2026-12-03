# Changebrief

A working local packaging workspace for **Esko AIForge Problem 1**, with a focused **Problem 2 artwork-checking extension**. Version 0.3.1.

The design closely follows [SIH Buddy](https://www.sihbuddy.in): the Archivo / Newsreader / IBM Plex Mono typography, paper palette, ultramarine accents, ruled borders, two entry cards, right-side illustration panel, and list/card review. Changebrief's identity, illustration, copy and implementation are original.

## Start on this Mac

Double-click **Start Changebrief.command**, then open **http://127.0.0.1:4173**. Keep the terminal open. The free model is already downloaded in this working folder; startup launches its local CPU server automatically. The source ZIP excludes that large download and all private project data.

## Start from the source ZIP

Requires Node.js 22+, Python 3, and Poppler (`pdftotext`, `pdftoppm`). On macOS, install missing dependencies with `brew install node python poppler`, then run these commands inside this folder:

```sh
npm run setup:ai
npm start
```

Setup downloads the official runtime and Qwen2.5 1.5B model, checks SHA-256 hashes, and keeps them inside `.local-ai/`. Allow roughly 1.3 GB of disk space and an internet connection for first setup. Inference then works offline without keys, subscriptions or per-request charges. Setup is repeatable and verifies cached model blobs.

On Linux/Windows, install [Ollama](https://ollama.com/download), run `ollama pull qwen2.5:1.5b`, keep Ollama running, and install Python/Poppler and Node before `npm start`. The bundled CPU startup path was tested on this Mac; the external Ollama path has not been tested here.

## Qwen connection recovery

In **Model settings**, use **Set up / reconnect Qwen**. A new extracted copy can download its own model with this button; no API key is required. **Test free AI** performs real inference. An installed model automatically starts on analysis/review requests and restarts after a stopped process. Connection errors are shown explicitly.

The repaired `P1-2` folder on this Mac has its own local runtime and model copy, so it does not depend on the original workspace folder. A fresh source ZIP still needs the one-time download. Optional `LOCAL_AI_HOME` can point to an existing installation.

Run `npm run test:recovery` to verify real inference after a stopped model and simultaneous cold requests.

## Working revision flow

1. **Use Berry Crunch sample** loads the organizer files and creates a quick brief using phrase rules. You can also upload a searchable PDF and optional XLSX, TXT or CSV specification.
2. In **Workbench**, choose **Free local AI** and click **Analyze documents** to run the actual Qwen model. Free AI is selected by default when ready. Model settings includes **Test free AI** and status refresh.
3. Inspect the seven sample rows: weight, oil, honey replacement, marketing copy, barcode hold, and derived nutrition/claims review. Each shows its actual origin: model, local rule, or dependency rule.
4. Use list/cards, search/filter, and evidence buttons. PDF evidence opens the correct original document with highlighted coordinates. Spreadsheet evidence retains sheet/row/cell text.
5. Edit, accept, reject, hold, or add instructions. Answer owner questions with an owner and a source. Editing an accepted instruction resets its review.
6. Save and reopen projects. Export CSV, JSON, or printable HTML with **Print / PDF**. Review notes and source history persist locally.
7. Finalization requires reviewed rows, resolved applicable owner questions, confirmed locations/instructions, and current inputs. It finalizes a design brief, not production artwork.

The small model is combined with conservative rules: exact email evidence quotes are validated; unsupported replacement text is held; missing known changes are supplemented by rules. The UI and records identify those origins rather than attributing rule results to the model. Model failures remain visible errors.

## Problem 2: artwork checks

Open **Artwork checks** and choose **Load sample & check**, or run against your uploaded source files. The six editable demonstration rules check:

- Required nutrition heading and storage copy.
- Sodium against specification cell B52: the sample artwork says **23 mg**, while the spreadsheet says **25 mg**. Coordinate matching joins tightly aligned PDF labels and values when extracted separately.
- Honey / vegan-claim conflict requiring owner review.
- Technical guide copy excluded by the demo company's release rule.
- Font sizes and certification artwork requiring human inspection.

Each finding includes a rule source, pass/fail/human-review status, and available document evidence. Filter findings, ask the free model for a cited next-step suggestion, record an acknowledgement/dispute, add a finding to the revision brief, and export the report as JSON. Review notes do not overwrite the original check status. Changing documents or the rulebook marks old findings stale and blocks new AI suggestions until rerun.

**Edit rulebook** accepts JSON pasted or imported from a file. Each rule needs `id`, `title`, `source` and `type`. Supported types are `required_text` / `prohibited_text` (with `text`), `spec_value` (`text` plus `cell`), `conflict` (`text` plus `other`), and `manual`. Restore demo rules is included. Specification cell references must resolve uniquely; ambiguous references remain review items.

These are demonstration company rules, not an official FDA/FSSAI compliance engine. The sample specification is marked Draft / In Review. A mismatch alone does not prove which source is correct. The model selects a next step from a bounded action list and cites known evidence IDs. It cannot rewrite source values or check statuses. Suggestions still require owner review.

## Architecture and data

```text
Browser → local Node API → Python/Poppler → PDF text + coordinates / XLSX cells
                      → local Qwen model → validated email intents
                      → phrase rules + dependency rules → reviewed revision brief
                      → supplied rulebook + source comparison → artwork findings
                      → local JSON storage → CSV / JSON / printable HTML
```

No runtime npm packages are required. Qwen runs through the downloaded llama.cpp CPU server on this Mac, or an existing Ollama service. Its [1.5B model listing](https://ollama.com/library/qwen2.5:1.5b) specifies a 986 MB Q4 model and Apache 2.0 license. Setup pins the macOS runtime to Ollama v0.40.19 with its official release checksum. Downloaded third-party notices stay with the runtime.

The app listens only on `127.0.0.1:4173`. The managed model server uses `127.0.0.1:11435`; an external Ollama service normally uses port 11434. Stop the app with Ctrl-C; it stops only a model process it started. Uploaded files and saved projects live in `runtime/`. The app is a single-user local prototype, not a publicly hosted multi-user service.

Optional cloud AI remains available under **Model settings → Optional cloud provider**. Keys stay in server memory and are never saved with projects. `.env.example` also documents process configuration. Cloud mode sends the email and extracted text to the chosen compatible provider; free local mode does not.

## Verification

With the app running:

```sh
npm ci
npm test
npm run test:ai
```

`npm test` covers actual PDF upload/extraction/preview, XLSX cells, changed emails, negation, fabricated quote rejection, private file exclusion, review gates, persistence and exports; six artwork rules, the sodium mismatch, spatial matching that rejects values on another row, manual/ambiguous review, stale findings; and jsdom UI interaction coverage for sample loading, cards/list, search/filter, editing, source highlights, questions, theme, settings, saved projects, findings, review notes, and rulebook rechecks.

`npm run test:ai` calls the real installed Qwen model: connection test, seven-row hybrid brief with model-derived intents, and a cited next-step suggestion. These checks passed during development. They verify the demonstrated workflows, not general model accuracy. Browser rendering and pixel-level comparison could not be checked because browser access was unavailable.

## Scope and limits

- Searchable PDFs only, up to 12 pages and 16 MB. Scanned images, vector-only logos and barcodes need manual review; automatic OCR/barcode decoding is not implemented.
- Local AI emails are limited to 6,000 characters; phrase/cloud analysis allows up to 16,000. The small model can miss or misinterpret wording. Review every generated instruction.
- Text presence checks do not establish whole-page visual compliance. Spatial matching is deliberately narrow; complicated table layouts remain human-review items.
- No PDF artwork editing, nutrition calculation, GS1 allocation or regulatory release approval.
- Saved work is local to this machine. The source package excludes runtime data, model files, API keys and test dependencies.
- Organizer sample assets are supplied for the challenge; respect organizer reuse terms.

See `docs/hackathon-strategy.md` for the positioning and under-two-minute demo script. A real demo recording and portal submission are still team actions; this project has not been submitted or publicly deployed.


## Groq integration and comparison

Set AI_BASE_URL=https://api.groq.com/openai/v1 and AI_MODEL=qwen/qwen3.8-27b with your own AI_API_KEY in .env. Never distribute .env. The supplied key was verified against Groq; no key is included in this package. Model availability and account quotas can change.

Configured Groq is selected by default. Only the request email is sent for cloud intent extraction; document evidence mapping runs locally. The previous full-document payload exceeded the account token limit. One tested sample returned seven rows in about one second; this is a single-run observation, not a benchmark. Local Qwen remains separately selectable. Artwork next-step suggestions currently use local Qwen.

Use Compare Groq & local in Workbench to compare validated suggestions, model-derived row counts and measured request duration on identical inputs. This leaves the saved brief unchanged. A disagreement is a reviewer prompt, not an accuracy score.

Demo differentiator: show the same request through both models, inspect a disagreement against the PDF, resolve the owner question, and export the reviewed brief. Do not claim regulatory approval or guaranteed wins. The accompanying PNG is a concept illustration with fictional sample details, not a rendering of the actual app. Browser visual QA was not available; UI interactions were tested with jsdom.
