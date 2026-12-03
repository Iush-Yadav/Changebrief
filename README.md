# Changebrief

A packaging update often starts with a short email. But an instruction like “increase the weight to 600 g” or “replace honey with date syrup” can affect more than one part of the pack. Someone still has to find the relevant artwork elements, identify missing information, and explain exactly what the designer should change.

We built Changebrief to make that handoff clearer.

The user uploads the existing artwork, adds an optional product specification, and pastes the change-request email. Changebrief turns the request into a structured revision brief showing the current value, proposed instruction, artwork location, reason, and supporting evidence for each change.

We tested the workflow using the supplied Berry Crunch artwork and product information. The prototype handles the requested weight, oil, sweetener, marketing-copy and barcode changes. It also raises nutrition and claims review questions where the consequences need an owner’s confirmation.

We wanted the AI to help without hiding uncertainty. Reviewers can inspect the source evidence, edit instructions, accept or reject rows, and record owner decisions. Missing values remain unresolved instead of being invented. The brief also keeps a separate list of what should remain unchanged, and finalization is blocked while required review items are open.

Our additional feature is side-by-side model comparison. The same request can run through Groq-hosted Qwen and a smaller local Qwen model. Reviewers can compare their suggestions and response times without overwriting the saved brief. When the models disagree, the original documents—not a majority vote—remain the basis for the decision.

We also included a small artwork-checking extension that compares searchable artwork text against an editable company rulebook and specification. Findings retain their evidence and distinguish rule deviations from items requiring human review.

The prototype uses HTML, CSS and JavaScript for the interface, a Node.js backend, Python and Poppler for document extraction, and Qwen models for AI assistance. Briefs and review decisions are saved locally and can be exported as CSV, JSON or printable HTML.

Changebrief prepares a reviewed design handoff; it does not approve packaging for production. Scanned artwork, visual certification checks and regulatory approval remain outside the current prototype’s scope.
