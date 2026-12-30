# First Fruit — local receipt digest
Source cut: BananaSpork main 4a109d6f7a286113d49329ff5544a4c9c4f89c91; Full Measure native crossing b16b552d847d5c88e224f908feae99306af02f09, Actions run 52794689259. Inspected server.ts, IntelligencePanel.tsx, intelligenceService.ts and intelligence tests at the BananaSpork source cut. Scope: factual receipt lookup only; no change to model-assisted semantic summary, child-facing features, authentication, or source authority.

Existing optional Gemini summary calls /api/intelligence/summarize-changes. The local digest uses the already-projected accessible change list and displays up to three latest exact receipt fields. No model call, new network request, persisted data or new authority. It is not a semantic summary or an authorization boundary. No real household data used in tests.

## Measurement protocol
Compare a deliberately chosen factual lookup task (identify latest three recorded events, exact actors and details, open source references) on the local digest versus the existing opt-in summary. Record task completion, exact field/source correctness, actual provider requests and actual billed units if available, time and user preference. Keep semantic synthesis separate; not an equivalent replacement for that task. Do not log receipt contents or household identities. Use synthetic fixtures first; any human pilot needs separate consent. No automatic routing of private information or paid requests for benchmarking.

A local digest render requires zero additional provider calls by design; no claim that users would otherwise have requested AI, nor that any invoice was reduced. Owner review, UI evidence and observed comparable usage are needed before asserting avoided calls or money. Reinvest nothing without verified savings and separate approval.

Riqor phase gates: source inspection and scoped design complete; implementation and negative-control tests written; CI and human UI review pending. Independent agent execution is not available in this connector environment. No merge or deployment authorized.
