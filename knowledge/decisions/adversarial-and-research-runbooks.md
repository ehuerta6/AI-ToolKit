# Decision: Multi-Agent Debate, Deep Research & Runbook Design Principles

Status: Accepted

## Context

When expanding AI Toolkit's Workflow Playbooks / Runbooks (Issue #115), we evaluated 2025–2026 empirical findings on Multi-Agent Debate (MAD), adversarial critique, LLM Councils, and parallel web research to ensure our runbooks improve real decision quality without wasting tokens or triggering false consensus.

## Key Research Principles Adopted

1. **Debate selectively, never by default:** Unbounded multi-agent debate can degrade accuracy when persuasive but wrong agents override correct ones (*Debate or Vote*, NeurIPS 2025) or induce *Critique-Induced Confusion* on open generative tasks. Use debate for **verification, threat detection, and high-stakes contested decisions** where critiques must cite concrete evidence.
2. **Prevent inter-agent sycophancy & disagreement collapse:** Blindly agreeing agents (*peacemakers*) collapse toward majority bias, while rigid *Devil's Advocate* roles degrade trust. Require **independent blind first passes**, assign distinct analytical lenses, limit debate to **2–3 bounded rounds** (or stop at evidence saturation), and **preserve well-supported minority dissent** in the final output.
3. **Bind critiques to repair (*Critique Uptake*):** Advisory review comments left outside the working context are frequently ignored. In high-stakes code/UI runbooks, feed accepted blocking findings directly into the patcher's context and verify the repair deterministically.
4. **Parallelize reads, centralize writes (Deep Web Research):** Fan out 3–5 independent researchers in parallel with explicit scope boundaries and anti-SEO primary-source rules, store structured findings in an evidence ledger, and synthesize the final matrix in a single pass with strict citation verification.
5. **Use controlled overlap to catch conflicting evidence:** Purely partitioned workers lose cross-source contradictions during summarization (*Split* vs *Same* context). Add a cross-cutting contrast researcher or deterministic freshness/authority arbitration gate that preserves `OPEN CONFLICT` rather than guessing.
6. **Hold the human gate:** Agreement among agents is not approval. Consequential product, architecture, and merge decisions stay **Proposed** until explicitly approved by the owner.

## Consequences

- AI Toolkit's Portal and `WORKFLOWS.md` organize **18 Runbooks** across five domains: **Adversarial & Debate**, **Deep Research**, **Engineering**, **Audit & Ops**, and **Learning & Career**.
- Every runbook specifies its **trigger signal**, **step sequence** (skills, agents, templates), **governing rules**, **model budget**, **decision gate**, and a ready-to-copy kickoff prompt.
