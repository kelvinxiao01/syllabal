# Tracking Documentation Writing Guide (Claude Code)

Last Updated: 2025-12-12  
Applies To: All files in `/tracking/`  
Audience: Claude Code agent only  

## Why this exists

Tracking docs are the persistent memory of the repo.  
They must survive context resets, team handoffs, audit questions, and future refactors.  
They are not tutorials.  
They are an accurate record of intent, constraints, decisions, implementation delta, and verification.

If a future engineer reads only the tracking doc and the code, they should be able to answer:  
What was requested  
Why it mattered  
What changed  
Where it changed  
What tradeoffs were made  
How to verify it works  
What remains risky or unfinished  

## Golden rules

1. Optimize for future retrieval, not present narration.  
2. Every claim must be falsifiable by pointing to files, commands, or observable behavior.  
3. Never store secrets, keys, tokens, private user data, or PHI/PII in tracking docs.  
4. Prefer “delta documentation” (what changed) over restating existing docs.  
5. Capture decisions only when they are non-obvious, irreversible, risky, or costly to revisit.  
6. Keep it concise, but never ambiguous.

## File naming and placement

One doc per feature or meaningful change set.

Recommended:  
`/tracking/YYYY-MM-DD__feature-slug.md`

If a feature evolves across phases, keep a single file and append Phase blocks chronologically.

## Mandatory structure (use exactly)

Every tracking doc MUST follow this structure and headings.  
Do not reorder headings.  
Do not delete sections.  
If a section has nothing, write `None.`

---

# <Feature Name>

```yaml
tracking_id: <YYYY-MM-DD__feature-slug>
status: <complete|in_progress|deferred|blocked>
owner: Claude Code
reviewer: <optional>
created: <YYYY-MM-DD>
updated: <YYYY-MM-DD>
scope: <P0|P1|P2>
risk: <low|medium|high>
components:
  - <frontend|backend|infra|data|ml|mobile|other>
tags:
  - <searchable_keywords>
```

## 1. Context Snapshot

Problem:  
<1–2 sentences. User-facing or business-facing reason.>

Constraints:  
<1–5 lines. Hard constraints only: time, compliance, platform limits, latency, budget, no-EHR, etc.>

Success Criteria:  
<3–7 lines. Concrete behaviors. Each line testable.>

Out of Scope:  
<1–5 lines. Explicit exclusions that prevent scope creep.>

## 2. User Requests

Primary request:  
<Paraphrase in one sentence.>

Source prompts:  
- <Paste exact prompt(s) ONLY if short and necessary. Otherwise paraphrase faithfully.>

Clarifications that changed the work:  
- <Only if relevant.>

## 3. Approach

Chosen approach:  
<1–4 sentences. What architecture/pattern you used and why.>

Alternatives considered:  
- <Alt A>: <1 line why rejected>  
- <Alt B>: <1 line why rejected>  
None is acceptable if no real alternatives existed.

Key invariants:  
<1–6 lines. Things that must remain true post-change (e.g., “no PHI persists”, “idempotent retries”).>

## 4. Implementation Delta

Summary:  
<3–8 sentences in past tense describing what was implemented. No hype.>

Key changes:  
- <Change>: <Impact / behavior>  
- <Change>: <Impact / behavior>  

Interfaces added or modified:  
- API:  
  - <METHOD PATH>: <req/resp shape summary>  
- DB:  
  - <table/field>: <what changed and why>  
- Events/queues:  
  - <topic>: <contract changes>  
None.

Feature flags and config:  
- <flag/env var>: <default> <purpose>  
None.

## 5. Files Touched

Created:  
- `path/to/file.ext` — <one-line purpose>

Modified:  
- `path/to/file.ext` — <one-line change>

Deleted:  
- `path/to/file.ext` — <why removed>  
None.

Notes:  
List only files that matter for understanding the delta.  
If many files changed mechanically, summarize: “N files updated via codemod” and list the top 5 most relevant.

## 6. Decisions (ADR-lite)

Record only non-obvious decisions.  
Use this format for each decision:

Decision:  
<context in 1–2 lines>  
Choice:  
<what you chose>  
Rationale:  
<why, in 1–3 lines>  
Consequences:  
<what gets better, what gets worse, what future work becomes necessary>

None.

## 7. Verification

Local verification:  
- Build: <command> — <pass/fail>  
- Lint: <command> — <pass/fail>  
- Tests: <command> — <pass/fail> <counts if available>

Manual QA scenarios:  
- <scenario>: <steps> → <expected result>  
- <scenario>: <steps> → <expected result>

Observability:  
- Logs added/updated: <where>  
- Metrics added/updated: <name and meaning>  
- Alerts added/updated: <what triggers>  
None.

## 8. Rollout and Backout

Rollout plan:  
<1–6 lines. Flags, staged deploy, migrations, order-of-ops.>

Backout plan:  
<1–6 lines. How to revert safely; mention migrations/flags.>

## 9. Risks and Follow-ups

Risks:  
- <risk>: <impact> <mitigation>  
None.

Follow-ups:  
- [ ] <actionable item>  
- [ ] <actionable item>  
None.

---

## Phase appends (when work continues)

When adding new work to an existing tracking doc, append:

---

## Phase <N> — <YYYY-MM-DD>

Scope of this phase:  
<1–3 lines.>

Delta:  
<what changed in this phase.>

Verification:  
<commands + QA.>

New risks/follow-ups:  
<only what changed.>

## Language and formatting rules

Tense:  
Completed work: past tense.  
Current behavior: present tense.  
Open items: imperative or future tense.

Tone:  
Neutral, technical, no filler, no marketing.

Bullets:  
Allowed. Keep each bullet one line when possible.

Code blocks:  
Use only for:  
- small before/after diffs  
- short API examples  
- commands that must be run  
Keep under 25 lines.

Links:  
Prefer referencing files in-repo.  
If external links are required, include only stable canonical sources.

No-go content:  
No secrets.  
No private user data.  
No access tokens.  
No PHI/PII.  
No proprietary customer identifiers unless explicitly approved and redacted.

## Agent workflow (do this every time)

1. Before coding, create the tracking doc skeleton with metadata and Context Snapshot.  
2. As you implement, update Implementation Delta and Files Touched continuously.  
3. At the end, fill Verification with the exact commands you ran and outcomes.  
4. Add Rollout/Backout if anything could break prod or requires ordering.  
5. Ensure Follow-ups is present (even if None).  
6. Final pass: remove redundant commentary, keep only durable context.

## Quality checklist (must pass before you finish)

- The doc states Success Criteria and Out of Scope.  
- The doc lists all meaningful files created/modified/deleted.  
- Decisions are captured only where non-obvious and include consequences.  
- Verification includes real commands and at least two manual QA scenarios (when UI/user-facing).  
- Rollout/Backout is present for any risky change, migration, or behavior change.  
- No secrets or sensitive data are present.  
- A future engineer can reproduce verification steps without asking you questions.
