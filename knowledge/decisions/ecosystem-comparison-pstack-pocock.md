# Decision: Ecosystem Comparison — AI Toolkit vs Potato Stack (pstack) & Matt Pocock (Issue #115)

Status: Accepted

## Context

Issue [#115](https://github.com/ehuerta6/AI-ToolKit/issues/115) asked to benchmark AI Toolkit against **Potato Stack (`pstack` by Lauren Tan / Cursor plugins)** and **Matt Pocock's `mattpocock/skills`** to identify concrete improvements in workflows, CLI distribution, Portal UX, skills, and agent ergonomics.

## Side-by-Side Comparison

| Dimension | AI Toolkit (ours) | Potato Stack (`pstack`) | Matt Pocock (`mattpocock/skills`) |
| --- | --- | --- | --- |
| **Core spine** | `project-viability` → `product-grill`/`grill-me` → `to-spec` → `to-issues` → `implement-issue` → `verify-change` → `review-pr` | `poteto-mode` router → task playbooks (`feature`, `bug`, `refactor`, `shipping`, `babysit`) → `Prove It Works` | `grill-me` / `grill-with-docs` → `to-spec` → `to-issues` → implement + fresh subagent review |
| **Workflow routing** | `WORKFLOWS.md` scenario table + interactive Portal Playbooks | Single slash command (`/poteto-mode`) + read-only helper (`/poteto-help`) that suggests prompts before spending tokens | Dedicated router skill (`ask-matt`) that routes to the right flow without starting work |
| **Principles & steering** | 7 canonical `rules/*.md` files (`context`, `engineering`, `security`, `ui`, `writing`, `github`, `definition-of-done`) | Short named principles (`Model the Domain`, `Boundary Discipline`, `Prove It Works`, `Guard the Context Window`) usable as 3-word steering cues | Compact, opinionated skills (`grill-me`, `tdd`, `write-a-prd`) with minimal ceremony |
| **Grilling / Discovery** | `product-grill` (product-only), `grill-me` (product+tech), `adversarial-discovery` & `adversarial-design` (bounded debate) | `interrogate` for contested design, `architect` for parallel design exploration, `prototype` for forks | Separates stateless `grill-me`, repo-aware stateful `grill-with-docs` (maintains `GLOSSARY.md`/ADRs), and `wayfinder` for large initiatives |
| **Verification** | `verify-change`, `create-verification-skill`, `maintain-verification-skill` (already adapted from PStack) | Real-surface verification (`Prove It Works`, `control-ui`, `control-cli`) with screenshots/logs | TDD + fresh subagent review |
| **Distribution & Portal** | `npx skills` + `setup/install.py` profiles + live GitHub Pages Developer Portal | Cursor plugin bundle (`/setup-pstack`) with effort/model budget per role | `npx skills@latest add mattpocock/skills --skill=...` + AI Hero docs |

## Key Ideas Worth Adopting

1. **Named End-to-End Playbooks (from `pstack`):** Instead of only listing isolated scenario links in `WORKFLOWS.md`, bundle concrete end-to-end playbooks (`Idea → Shipped`, `Single Issue`, `Multi-Issue Batch`, `Bug Fix`, `UI Critique & Polish`, `DB/Security`, `Docs Sync`) with exact skill/agent/rule/template sequences and exit gates.
2. **Model / Effort Budgeting (from both `pstack` and Matt Pocock):** Document explicitly which steps warrant the strongest reasoning model (grilling, architecture, spec review, security audit, PR review) vs a faster/cheaper model (well-scoped issue implementation, boilerplate, doc formatting).
3. **Zero-install skill trials & profile CLI (`vercel-labs/skills` + `setup/`):** Support `npx skills use ehuerta6/AI-ToolKit@<skill>` for one-off runs alongside curated profiles in `setup/profiles.json` and `setup/install.py` (`--profile core|fullstack|planning|review|writing|student`).
4. **Interactive Portal Playbooks & Bundle Builder:** Let users browse playbooks visually in the Developer Portal, search across all categories globally (`/`), copy Markdown from any artifact, and generate a ready-to-paste `npx skills add` command for any combination of skills.
5. **Subagent Context Discipline (`Guard the Context Window`):** Keep bulk file exploration and independent reviews in subagents (`pr-reviewer`, `security-auditor`, `spec-reviewer`, `docs-maintainer`) while returning compact structured findings to the main thread.

## What We Intentionally Keep Different

- **Platform-agnostic canonical vault:** Unlike Cursor-only plugins, AI Toolkit stays portable across Codex, Claude Code, Cursor, Gemini CLI, and ChatGPT/Claude/Gemini Projects.
- **Explicit human approval gates:** We keep strict owner approval boundaries before merges, destructive actions, and adopting experimental workflows (`rules/context.md`, `agents/batch-orchestrator.md`), rather than full-auto shipping.
- **Durable `knowledge/` separation:** Rather than duplicating GitHub issue history into local files, `knowledge/` stays lean and links back to canonical issues/PRs.
