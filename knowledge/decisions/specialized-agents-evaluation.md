# Decision: Specialized Agents Evaluation (Issue #111)

Status: Accepted

## Context

Issue [#111](https://github.com/ehuerta6/AI-ToolKit/issues/111) evaluates six candidate specialized agents to expand review and maintenance capabilities without duplicating existing skills/agents or wasting tokens on redundant subagent hops.

AI Toolkit's agent principle (from `AGENTS.md`): **use specialized agents only when isolating responsibility or context materially improves quality; do straightforward work directly.**

## Evaluation Matrix

| Candidate | Verdict | Rationale | Target artifact |
| --- | --- | --- | --- |
| **Security Reviewer** | **CREATE** | High-impact, distinct adversarial mindset (threat modeling, trust boundaries, authn vs authz, secrets, injection, untrusted inputs). `rules/security.md` defines static constraints and `pr-reviewer.md` only checks security lightly; high-risk PRs, auth changes, and releases benefit from a dedicated read-only pass. | `agents/security-auditor.md` |
| **Documentation Maintainer** | **CREATE** | Clear isolated responsibility: verify and synchronize `README.md`, `WORKFLOWS.md`, API/feature docs, changelogs, and `knowledge/` against actual code diffs without touching implementation logic. Prevents doc drift while keeping implementers focused. | `agents/docs-maintainer.md` |
| **Overengineering Reviewer** | **EXTEND EXISTING** | Creating a separate agent duplicates `pr-reviewer.md` and `skills/review-pr/SKILL.md` (which already includes Thermonuclear/Ponytail simplification checks and `rules/engineering.md`). Spawning two PR reviewers for the same diff wastes tokens and fragments feedback. Sharpened `agents/pr-reviewer.md` with an explicit incidental-complexity pass instead. | `agents/pr-reviewer.md` |
| **UI/UX Roaster** | **EXTEND EXISTING** | `skills/impeccable/SKILL.md` already provides dedicated `Critique` and `Audit` modes covering hierarchy, states, accessibility, responsive behavior, and AI-UI anti-patterns. A standalone agent would duplicate 250+ lines of UI guidance; instead, route UI roasts directly to `impeccable` in `Critique`/`Audit` mode via `WORKFLOWS.md`. | `skills/impeccable/SKILL.md`, `WORKFLOWS.md` |
| **Adversarial Debater** | **EXTEND EXISTING** | `skills/adversarial-discovery/SKILL.md` and `skills/adversarial-design/SKILL.md` already orchestrate independent multi-perspective debate with dissent preservation. Exposing a standalone global debater agent risks invoking expensive debate loops on routine decisions. Keep debate scoped inside those skills. | `skills/adversarial-discovery/SKILL.md` |
| **Report Writer** | **DISCARD** | `rules/writing.md` (especially *Implementation updates*), `skills/unslop/SKILL.md`, `skills/humanizer/SKILL.md`, and `skills/handoff/SKILL.md` already produce concise, evidence-backed summaries. Delegating reporting to a separate agent adds latency, context-transfer loss, and token overhead. | Existing writing rules & skills |

## Consequences

- `agents/` grows selectively from 6 to **8 agents** (`batch-orchestrator`, `docs-maintainer`, `mentor`, `pr-reviewer`, `security-auditor`, `spec-reviewer`, `supabase-database-reviewer`, `test-engineer`).
- Every agent follows a consistent structure: role, invocation trigger, responsibilities, output format, and explicit read/write boundaries.
- `agents/spec-reviewer.md` is strengthened to match the rigor of the other reviewers.
