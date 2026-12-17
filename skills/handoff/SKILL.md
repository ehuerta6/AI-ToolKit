---
name: handoff
description: Transfer unfinished work to a fresh agent or session using concise context pointers instead of duplicating existing artifacts.
---

# Handoff

Create enough context for a fresh agent to continue the work without reconstructing the session from scratch.

Prefer references to durable artifacts over copying their contents.

Follow project conventions first. Otherwise use a descriptive task title and a kebab-case filename if saving, such as `password-recovery.md`. Use the project’s terms and preserve native issue references.

## Include in this order

- **Goal** — Name the intended outcome.
- **Current state** — Say what is complete and where to find the work.
- **Next action** — Give the first concrete step. If blocked, name the prerequisite or decision needed first.
- **Verification** — Separate passed, failed and unverified work. When later edits could invalidate results, identify the tested revision and what to rerun.
- **Context** — Link authoritative sources. Include only decisions and suggested skills that affect continuation.
- **Remaining work** — Mention additional steps and open questions only when they affect what happens next.

Omit empty sections and remove drafting prompts.

## Rules

- Keep the handoff compact.
- Prefer pointers over duplicated context.
- Preserve exact identifiers when they matter.
- Do not invent completed work.
- Do not claim verification that did not happen.
- Redact secrets, credentials, and unnecessary personal information.
- Do not repeat information already stored in canonical artifacts.

## Completion

A handoff is complete when a fresh agent can identify:

- the goal;
- the current state;
- the authoritative context;
- the next useful action;
- unresolved risks or questions.
