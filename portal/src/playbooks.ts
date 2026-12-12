export type PlaybookCategory =
  | "adversarial"
  | "research"
  | "engineering"
  | "audit-ops"
  | "learning-career";

export type PlaybookStep = {
  label: string;
  path?: string;
  kind: "skill" | "agent" | "rule" | "template" | "instruction";
  optional?: boolean;
};

export type Playbook = {
  id: string;
  category: PlaybookCategory;
  title: string;
  signal: string;
  summary: string;
  modelBudget: string;
  decisionGate: string;
  kickoffPrompt: string;
  steps: PlaybookStep[];
  rules: string[];
};

export const playbookCategoryLabels: Record<PlaybookCategory, string> = {
  adversarial: "Adversarial & Debate",
  research: "Deep Research",
  engineering: "Engineering",
  "audit-ops": "Audit & Ops",
  "learning-career": "Learning & Career",
};

export const playbooks: Playbook[] = [
  // --- ADVERSARIAL & DEBATE (5) ---
  {
    id: "multi-agent-debate-council",
    category: "adversarial",
    title: "Multi-Agent Debate & Decision Council",
    signal: "Contested technical/product decision, high uncertainty, or competing trade-offs",
    summary:
      "Run 3–5 independent blind analyses with distinct lenses, execute max 2–3 bounded cross-examination rounds (anti-sycophancy), and synthesize with a Chairman or Dual-Arbiter while preserving minority dissent.",
    modelBudget: "Strongest reasoning model for blind passes, rebuttal, and synthesis.",
    decisionGate: "Human approval required; minority objections with hard evidence stay visible.",
    kickoffPrompt:
      "Run the Multi-Agent Debate & Decision Council runbook using skills/adversarial-discovery/SKILL.md: freeze the decision & constraints, run 3 independent blind passes with distinct lenses, run at most 2 evidence-backed challenge rounds (no changing positions without new evidence), preserve minority dissent, and record a Proposed decision in templates/DECISION.md.",
    steps: [
      { label: "adversarial-discovery", path: "skills/adversarial-discovery/SKILL.md", kind: "skill" },
      { label: "research-and-compare", path: "skills/research-and-compare/SKILL.md", kind: "skill", optional: true },
      { label: "DECISION.md", path: "templates/DECISION.md", kind: "template" },
      { label: "spec-reviewer", path: "agents/spec-reviewer.md", kind: "agent", optional: true },
    ],
    rules: ["rules/context.md", "rules/writing.md"],
  },
  {
    id: "adversarial-product-design",
    category: "adversarial",
    title: "Adversarial Product & Architecture Design",
    signal: "Major product or complex feature with multiple unresolved design decisions",
    summary:
      "Ground in project sources, build a Decision Dependency Graph, selectively run adversarial-discovery + disposable prototypes, consolidate into SPEC.md, and simulate implementation readiness before coding.",
    modelBudget: "Strongest reasoning model across discovery, architecture trade-offs, and spec review.",
    decisionGate: "Label SPEC implementation-ready only with 0 blocking guesswork + explicit owner approval.",
    kickoffPrompt:
      "Run the Adversarial Product & Architecture Design runbook using skills/adversarial-design/SKILL.md: ground in existing docs/code, map open decisions by dependency, use adversarial-discovery only for contested decisions, prototype ungrillable forks, draft templates/SPEC.md, and run agents/spec-reviewer.md before requesting approval.",
    steps: [
      { label: "adversarial-design", path: "skills/adversarial-design/SKILL.md", kind: "skill" },
      { label: "product-grill / grill-me", path: "skills/product-grill/SKILL.md", kind: "skill" },
      { label: "adversarial-discovery", path: "skills/adversarial-discovery/SKILL.md", kind: "skill", optional: true },
      { label: "prototype", path: "skills/prototype/SKILL.md", kind: "skill", optional: true },
      { label: "to-spec", path: "skills/to-spec/SKILL.md", kind: "skill" },
      { label: "spec-reviewer", path: "agents/spec-reviewer.md", kind: "agent" },
    ],
    rules: ["rules/context.md", "rules/engineering.md", "rules/security.md"],
  },
  {
    id: "idea-spec-roast",
    category: "adversarial",
    title: "Idea, Pitch or Spec Roast (Typed Stress-Test)",
    signal: "Roast this idea, stress-test a pitch/PRD, or check if it's worth building",
    summary:
      "Decompose the idea into falsifiable hypotheses, attack each from Skeptical User, Incumbent Competitor, and Execution Auditor lenses, require evidence-backed defense, and issue a blunt BUILD / VALIDATE FIRST / DON'T BUILD verdict.",
    modelBudget: "Strongest reasoning model for grilling and skeptic critiques.",
    decisionGate: "Verdict (BUILD / VALIDATE FIRST / DON'T BUILD) with top 3 unresolved lethal risks listed.",
    kickoffPrompt:
      "Run the Idea/Spec Roast runbook using skills/project-viability/SKILL.md and skills/grill-me/SKILL.md: extract falsifiable hypotheses, roast each from Skeptical User, Competitor, and Execution lenses (no generic feedback — every critique needs a concrete failure mode and validation experiment), and conclude with BUILD, VALIDATE FIRST, or DON'T BUILD.",
    steps: [
      { label: "project-viability", path: "skills/project-viability/SKILL.md", kind: "skill" },
      { label: "product-grill", path: "skills/product-grill/SKILL.md", kind: "skill", optional: true },
      { label: "grill-me", path: "skills/grill-me/SKILL.md", kind: "skill" },
      { label: "adversarial-discovery", path: "skills/adversarial-discovery/SKILL.md", kind: "skill", optional: true },
    ],
    rules: ["rules/context.md", "rules/writing.md"],
  },
  {
    id: "ui-ux-roast-repair",
    category: "adversarial",
    title: "UI/UX Visual Roast & Verified Repair",
    signal: "Roast this UI, fix layout hierarchy, states, a11y, or visual polish",
    summary:
      "Run blind UI critique across hierarchy, real states (empty/loading/error/overflow), accessibility, and AI-slop anti-patterns; apply bounded fixes directly and verify across desktop and mobile viewports.",
    modelBudget: "Strongest model for UX critique and hierarchy; visual inspection mandatory.",
    decisionGate: "0 critical a11y/flow defects remaining after real rendered re-inspection.",
    kickoffPrompt:
      "Run the UI/UX Visual Roast & Verified Repair runbook using skills/impeccable/SKILL.md (Critique + Audit modes) and rules/ui.md: list concrete defects by region and severity, fix the highest-impact batch without redesigning outside scope, and verify across desktop and mobile viewports.",
    steps: [
      { label: "impeccable", path: "skills/impeccable/SKILL.md", kind: "skill" },
      { label: "verify-change", path: "skills/verify-change/SKILL.md", kind: "skill" },
      { label: "pr-reviewer", path: "agents/pr-reviewer.md", kind: "agent" },
    ],
    rules: ["rules/ui.md", "rules/definition-of-done.md"],
  },
  {
    id: "adversarial-code-security-panel",
    category: "adversarial",
    title: "High-Stakes Adversarial Code & Security Panel",
    signal: "Auth, RLS, Firestore rules, secrets, migrations, payments, or critical PRs",
    summary:
      "Run independent blind reviews across correctness/overengineering, security/trust boundaries, and database/RLS; feed blocking findings directly into the patcher (binding critique uptake) and re-verify deterministically.",
    modelBudget: "Strongest reasoning model for threat modeling, RLS, and independent PR review.",
    decisionGate: "0 Critical/High security or correctness blockers + deterministic checks pass on final head SHA.",
    kickoffPrompt:
      "Run the High-Stakes Adversarial Code & Security Panel: invoke agents/pr-reviewer.md, agents/security-auditor.md, and agents/supabase-database-reviewer.md (or skills/firebase/SKILL.md if Firebase) independently in read-only mode, bind every blocking finding to a concrete file/line/attack scenario, fix blockers, and re-run skills/verify-change/SKILL.md.",
    steps: [
      { label: "pr-reviewer", path: "agents/pr-reviewer.md", kind: "agent" },
      { label: "security-auditor", path: "agents/security-auditor.md", kind: "agent" },
      { label: "supabase-database-reviewer", path: "agents/supabase-database-reviewer.md", kind: "agent", optional: true },
      { label: "firebase", path: "skills/firebase/SKILL.md", kind: "skill", optional: true },
      { label: "verify-change", path: "skills/verify-change/SKILL.md", kind: "skill" },
    ],
    rules: ["rules/security.md", "rules/engineering.md", "rules/definition-of-done.md"],
  },

  // --- DEEP RESEARCH (3) ---
  {
    id: "deep-web-research-fanout",
    category: "research",
    title: "Deep Web Research Fan-Out & Decision Matrix",
    signal: "Investigate 3+ tools, frameworks, vendors, or strategies online and pick the best one",
    summary:
      "Parallelize 3–5 independent web researchers (one per option + one cross-cutting contrast researcher with controlled overlap to catch contradictions), collect primary-source evidence with dates, and synthesize a weighted decision matrix in one shot.",
    modelBudget: "Strongest model for brief, cross-cutting synthesis, and citation verification; parallel workers for read fan-out.",
    decisionGate: "100% cited claims from primary sources + decision thresholds showing what flips the winner.",
    kickoffPrompt:
      "Run the Deep Web Research Fan-Out & Decision Matrix runbook using skills/research-and-compare/SKILL.md: anchor today's date, define weighted criteria and deal-breakers, dispatch parallel researchers per option plus 1 cross-cutting contrast researcher to surface contradictions, exclude SEO fluff, and produce one cited decision matrix with flip thresholds.",
    steps: [
      { label: "research-and-compare", path: "skills/research-and-compare/SKILL.md", kind: "skill" },
      { label: "adversarial-discovery", path: "skills/adversarial-discovery/SKILL.md", kind: "skill", optional: true },
      { label: "DECISION.md", path: "templates/DECISION.md", kind: "template" },
      { label: "research-workspace", path: "project-instructions/research-workspace.md", kind: "instruction", optional: true },
    ],
    rules: ["rules/context.md", "rules/writing.md"],
  },
  {
    id: "anti-hype-due-diligence",
    category: "research",
    title: "Pro vs. Con Anti-Hype Due Diligence",
    signal: "Evaluate a hyped library, AI tool, vendor, or bold technical claim",
    summary:
      "Run bipolar parallel research: a Pro-Evidence investigator gathers official benchmarks/case studies while a Red-Team Contra-Evidence investigator hunts production postmortems, open GitHub issues, and hidden costs; finish with bounded rebuttal and Adopt/Trial/Reject verdict.",
    modelBudget: "Strongest reasoning model for red-team synthesis and final verdict.",
    decisionGate: "Verdict (Adopt / Trial / Reject / Needs PoC) with unresolved conflicts explicitly listed.",
    kickoffPrompt:
      "Run the Pro vs. Con Anti-Hype Due Diligence runbook using skills/research-and-compare/SKILL.md and skills/adversarial-discovery/SKILL.md: launch 1 Pro-Evidence researcher and 1 Red-Team Contra-Evidence researcher in parallel (primary sources, GitHub issues, real postmortems only — skip SEO blogs), run 1 evidence-only rebuttal round, and emit an Adopt / Trial / Reject verdict.",
    steps: [
      { label: "research-and-compare", path: "skills/research-and-compare/SKILL.md", kind: "skill" },
      { label: "adversarial-discovery", path: "skills/adversarial-discovery/SKILL.md", kind: "skill" },
      { label: "project-viability", path: "skills/project-viability/SKILL.md", kind: "skill", optional: true },
      { label: "DECISION.md", path: "templates/DECISION.md", kind: "template" },
    ],
    rules: ["rules/context.md", "rules/writing.md"],
  },
  {
    id: "volatile-info-freshness-arbitration",
    category: "research",
    title: "Volatile Info & Freshness Arbitration",
    signal: "Fast-changing APIs, pricing, model releases, or conflicting online docs",
    summary:
      "Query official docs, release changelogs, and recent analyses in parallel; resolve conflicts deterministically by publication date and primary authority, preserving OPEN CONFLICT tags instead of guessing when equal sources disagree.",
    modelBudget: "Standard workers for multi-channel retrieval; strong model for conflict arbitration.",
    decisionGate: "Every claim timestamped with cut-off date; unresolved equal-authority conflicts flagged OPEN CONFLICT.",
    kickoffPrompt:
      "Run the Volatile Info & Freshness Arbitration runbook using skills/research-and-compare/SKILL.md: search official docs, changelogs/releases, and recent technical analyses in parallel; arbitrate conflicts by publication date and primary-source authority (never average or guess — flag ties as OPEN CONFLICT); and record durable findings via skills/project-knowledge/SKILL.md if approved.",
    steps: [
      { label: "research-and-compare", path: "skills/research-and-compare/SKILL.md", kind: "skill" },
      { label: "project-knowledge", path: "skills/project-knowledge/SKILL.md", kind: "skill", optional: true },
      { label: "DECISION.md", path: "templates/DECISION.md", kind: "template", optional: true },
    ],
    rules: ["rules/context.md", "rules/writing.md"],
  },

  // --- ENGINEERING (5) ---
  {
    id: "idea-to-shipped",
    category: "engineering",
    title: "Idea to Shipped Feature",
    signal: "New feature from rough idea all the way to verified PR",
    summary:
      "Validate whether to build, resolve ambiguity before coding, slice into focused issues, implement minimally, verify on real behavior, and review independently.",
    modelBudget: "Strongest model for grilling, spec review, and PR review; standard model for scoped implementation.",
    decisionGate: "Approved SPEC + green verification evidence + independent PR review ready.",
    kickoffPrompt:
      "Run the Idea to Shipped Feature runbook: clarify requirements via product-grill or grill-me, write templates/SPEC.md with to-spec, review with agents/spec-reviewer.md, slice via to-issues, implement via implement-issue + verify-change, and finish with agents/pr-reviewer.md + github-flow.",
    steps: [
      { label: "project-viability", path: "skills/project-viability/SKILL.md", kind: "skill", optional: true },
      { label: "grill-me", path: "skills/grill-me/SKILL.md", kind: "skill" },
      { label: "prototype", path: "skills/prototype/SKILL.md", kind: "skill", optional: true },
      { label: "to-spec", path: "skills/to-spec/SKILL.md", kind: "skill" },
      { label: "spec-reviewer", path: "agents/spec-reviewer.md", kind: "agent" },
      { label: "to-issues", path: "skills/to-issues/SKILL.md", kind: "skill" },
      { label: "implement-issue", path: "skills/implement-issue/SKILL.md", kind: "skill" },
      { label: "verify-change", path: "skills/verify-change/SKILL.md", kind: "skill" },
      { label: "pr-reviewer", path: "agents/pr-reviewer.md", kind: "agent" },
      { label: "github-flow", path: "skills/github-flow/SKILL.md", kind: "skill" },
    ],
    rules: ["rules/context.md", "rules/engineering.md", "rules/definition-of-done.md"],
  },
  {
    id: "single-issue",
    category: "engineering",
    title: "Single Issue Delivery",
    signal: "One approved GitHub Issue ready to implement",
    summary:
      "Check open PRs for duplicate work, implement the minimal complete change, run real checks, and deliver a traceable PR with Closes #<issue>.",
    modelBudget: "Standard model for implementation; stronger model for independent PR review.",
    decisionGate: "Acceptance criteria met + real checks passed + PR linked via Closes #<issue>.",
    kickoffPrompt:
      "Run the Single Issue Delivery runbook: check open PRs to confirm no duplicate work is in progress, implement the issue using skills/implement-issue/SKILL.md, verify via skills/verify-change/SKILL.md, review via agents/pr-reviewer.md, and prepare the PR using skills/github-flow/SKILL.md.",
    steps: [
      { label: "ISSUE.md", path: "templates/ISSUE.md", kind: "template" },
      { label: "implement-issue", path: "skills/implement-issue/SKILL.md", kind: "skill" },
      { label: "verify-change", path: "skills/verify-change/SKILL.md", kind: "skill" },
      { label: "pr-reviewer", path: "agents/pr-reviewer.md", kind: "agent" },
      { label: "github-flow", path: "skills/github-flow/SKILL.md", kind: "skill" },
      { label: "PULL_REQUEST.md", path: "templates/PULL_REQUEST.md", kind: "template" },
    ],
    rules: ["rules/engineering.md", "rules/github.md", "rules/definition-of-done.md"],
  },
  {
    id: "multi-issue-batch",
    category: "engineering",
    title: "Multi-Issue Batch Execution",
    signal: "Several related open issues or 'Arma un flow'",
    summary:
      "Group open issues into dependency-aware waves, coordinate separate branches/worktrees, enforce independent review gates per PR, and refresh dependent PRs after merges.",
    modelBudget: "Strongest model for wave orchestration and review; standard model for isolated issue workers.",
    decisionGate: "Every wave PR passes independent review + checks on current head SHA before owner merge.",
    kickoffPrompt:
      "Run the Multi-Issue Batch Execution runbook: plan dependency waves using skills/issue-flow/SKILL.md and templates/BATCH.md, then execute approved waves via agents/batch-orchestrator.md with independent agents/pr-reviewer.md gates.",
    steps: [
      { label: "issue-flow", path: "skills/issue-flow/SKILL.md", kind: "skill" },
      { label: "BATCH.md", path: "templates/BATCH.md", kind: "template" },
      { label: "batch-orchestrator", path: "agents/batch-orchestrator.md", kind: "agent" },
      { label: "pr-reviewer", path: "agents/pr-reviewer.md", kind: "agent" },
      { label: "retro", path: "skills/retro/SKILL.md", kind: "skill", optional: true },
    ],
    rules: ["rules/github.md", "rules/definition-of-done.md"],
  },
  {
    id: "bug-regression",
    category: "engineering",
    title: "Bug Investigation & Regression Fix",
    signal: "Failing test, error stack, or user-reported regression",
    summary:
      "Capture a reproducible report, isolate the root cause with explicit hypotheses and evidence, add a deterministic regression test, and verify the fix.",
    modelBudget: "Strongest model for root-cause diagnosis; standard model for regression test and PR.",
    decisionGate: "Bug reproduced before fix + regression test fails without fix and passes with fix.",
    kickoffPrompt:
      "Run the Bug Investigation & Regression Fix runbook: capture steps in templates/BUG_REPORT.md, diagnose root cause with skills/debug-with-evidence/SKILL.md, add a regression test with agents/test-engineer.md, and verify via skills/verify-change/SKILL.md.",
    steps: [
      { label: "BUG_REPORT.md", path: "templates/BUG_REPORT.md", kind: "template" },
      { label: "debug-with-evidence", path: "skills/debug-with-evidence/SKILL.md", kind: "skill" },
      { label: "test-engineer", path: "agents/test-engineer.md", kind: "agent" },
      { label: "verify-change", path: "skills/verify-change/SKILL.md", kind: "skill" },
      { label: "pr-reviewer", path: "agents/pr-reviewer.md", kind: "agent" },
      { label: "github-flow", path: "skills/github-flow/SKILL.md", kind: "skill" },
    ],
    rules: ["rules/engineering.md", "rules/definition-of-done.md"],
  },
  {
    id: "verification-harness",
    category: "engineering",
    title: "Real-App Verification Harness & Maintenance",
    signal: "Need repeatable end-to-end app verification or local verify-<app> drifted",
    summary:
      "Generate a project-local verification skill with launch, doctor, drive, evidence, cleanup, and feature map; prove at least one real journey before calling it verified, and audit drift separately from product bugs.",
    modelBudget: "Standard model for harness setup; verify live behavior on real app surface.",
    decisionGate: "At least one real user journey proved with preserved evidence; doc drift separated from product regressions.",
    kickoffPrompt:
      "Run the Real-App Verification Harness runbook: use skills/create-verification-skill/SKILL.md to generate a project-local verify-<app> skill (or skills/maintain-verification-skill/SKILL.md if one already exists) and prove at least one real user journey.",
    steps: [
      { label: "create-verification-skill", path: "skills/create-verification-skill/SKILL.md", kind: "skill" },
      { label: "maintain-verification-skill", path: "skills/maintain-verification-skill/SKILL.md", kind: "skill", optional: true },
      { label: "verify-change", path: "skills/verify-change/SKILL.md", kind: "skill" },
    ],
    rules: ["rules/definition-of-done.md"],
  },

  // --- AUDIT & OPS (3) ---
  {
    id: "project-adoption-audit",
    category: "audit-ops",
    title: "Project Adoption & AI Config Audit",
    signal: "Adopt AI Toolkit into a repo or audit stale/duplicated AI instructions",
    summary:
      "Inspect existing repo instructions, stack, and global skills; classify every candidate as ADD / KEEP EXISTING / REPLACE / SKIP, remove drift, and keep instructions compact.",
    modelBudget: "Standard model for inventory; strong model for resolving conflicting repo rules.",
    decisionGate: "Explicit ADD/KEEP/REPLACE/SKIP table approved by owner before editing project config.",
    kickoffPrompt:
      "Run the Project Adoption & AI Config Audit runbook: inspect the repo's existing instructions and run skills/project-audit/SKILL.md + skills/ai-config-builder/SKILL.md to present an ADD / KEEP EXISTING / REPLACE / SKIP plan before making changes.",
    steps: [
      { label: "project-audit", path: "skills/project-audit/SKILL.md", kind: "skill" },
      { label: "ai-config-builder", path: "skills/ai-config-builder/SKILL.md", kind: "skill" },
      { label: "writing-for-agents", path: "skills/writing-for-agents/SKILL.md", kind: "skill", optional: true },
    ],
    rules: ["rules/context.md", "rules/writing.md"],
  },
  {
    id: "docs-knowledge-sync",
    category: "audit-ops",
    title: "Docs, Knowledge & Post-PR Compounding",
    signal: "Post-PR cleanup, stale README, catalog drift, or capturing durable lessons",
    summary:
      "Synchronize docs against verified code, capture only durable approved decisions in knowledge/, clean inflated prose with unslop, and run a retrospective to compound workflow improvements.",
    modelBudget: "Standard model for syncing and unslopping; run catalog validation before finish.",
    decisionGate: "validate_catalog.py passes + zero unverified claims added to docs or knowledge/.",
    kickoffPrompt:
      "Run the Docs, Knowledge & Post-PR Compounding runbook: invoke agents/docs-maintainer.md, capture only durable approved decisions via skills/project-knowledge/SKILL.md, clean prose with skills/unslop/SKILL.md, and optionally run skills/retro/SKILL.md.",
    steps: [
      { label: "docs-maintainer", path: "agents/docs-maintainer.md", kind: "agent" },
      { label: "project-knowledge", path: "skills/project-knowledge/SKILL.md", kind: "skill", optional: true },
      { label: "unslop", path: "skills/unslop/SKILL.md", kind: "skill" },
      { label: "writing-for-agents", path: "skills/writing-for-agents/SKILL.md", kind: "skill", optional: true },
      { label: "retro", path: "skills/retro/SKILL.md", kind: "skill", optional: true },
    ],
    rules: ["rules/writing.md", "rules/context.md"],
  },
  {
    id: "session-handoff-delegation",
    category: "audit-ops",
    title: "Session Handoff & Coding-Agent Delegation",
    signal: "Transfer unfinished work to a fresh chat or dispatch a scoped coding agent",
    summary:
      "Package compact pointers (never full doc dumps) into HANDOFF.md or AGENT_TASK.md, hand off cleanly, and independently inspect returned diffs and check outputs instead of trusting self-reports.",
    modelBudget: "Standard model for handoff packaging; independent inspection on return.",
    decisionGate: "Returned claims independently checked against actual diff and executed commands.",
    kickoffPrompt:
      "Run the Session Handoff & Coding-Agent Delegation runbook using skills/handoff/SKILL.md and templates/HANDOFF.md (or templates/AGENT_TASK.md for dispatching a coding agent): include only pointers, confirmed decisions, current state, verification gaps, and the exact next action.",
    steps: [
      { label: "handoff", path: "skills/handoff/SKILL.md", kind: "skill" },
      { label: "HANDOFF.md", path: "templates/HANDOFF.md", kind: "template" },
      { label: "AGENT_TASK.md", path: "templates/AGENT_TASK.md", kind: "template", optional: true },
      { label: "verify-change", path: "skills/verify-change/SKILL.md", kind: "skill", optional: true },
    ],
    rules: ["rules/context.md", "rules/definition-of-done.md"],
  },

  // --- LEARNING & CAREER (2) ---
  {
    id: "active-learning-study-loop",
    category: "learning-career",
    title: "Active Learning & Study Loop (TRACE + Notes)",
    signal: "Learn a new concept, prepare for an exam, or build atomic study notes",
    summary:
      "Use TRACE (Try → Review → Analyze → Challenge → Evaluate) or roadmap-driven Learning Coach with progressive hints, optionally pair with Mentor during implementation, and capture clean Markdown notes.",
    modelBudget: "Strong reasoning model for Socratic feedback and misconception diagnosis.",
    decisionGate: "Mastery proven via independent transfer/teach-back, not passive reading.",
    kickoffPrompt:
      "Run the Active Learning & Study Loop using project-instructions/TRACE.md (or project-instructions/learning-coach.md for a roadmap): start with a small Try prompt before lecturing, give progressive hints, test transfer, and save durable takeaways with skills/learning-notes/SKILL.md.",
    steps: [
      { label: "TRACE.md", path: "project-instructions/TRACE.md", kind: "instruction" },
      { label: "learning-coach", path: "project-instructions/learning-coach.md", kind: "instruction", optional: true },
      { label: "mentor", path: "agents/mentor.md", kind: "agent", optional: true },
      { label: "learning-notes", path: "skills/learning-notes/SKILL.md", kind: "skill" },
    ],
    rules: ["rules/writing.md"],
  },
  {
    id: "resume-roast-interview-prep",
    category: "learning-career",
    title: "Resume Roast, Claim-Guard & Interview Prep",
    signal: "Roast/tailor a technical resume against a JD or run mock interviews",
    summary:
      "Ground strictly in your verified Resume Bank (zero invented metrics), roast weak bullets ruthlessly, tailor to the target JD, clean phrasing with humanizer/unslop, and drill weak areas under interview conditions.",
    modelBudget: "Strongest model for recruiter-signal critique and realistic mock interviews.",
    decisionGate: "100% factual truth preserved from Resume Bank + 10-second recruiter scan passes.",
    kickoffPrompt:
      "Run the Resume Roast & Interview Prep runbook using skills/resume-review/SKILL.md and project-instructions/resume-reviews.md: roast weak bullets bluntly without inventing any facts or metrics, tailor to the target JD, polish wording with humanizer/unslop, and track interview weak spots via project-instructions/interview-prep.md.",
    steps: [
      { label: "resume-review", path: "skills/resume-review/SKILL.md", kind: "skill" },
      { label: "resume-reviews", path: "project-instructions/resume-reviews.md", kind: "instruction" },
      { label: "humanizer", path: "skills/humanizer/SKILL.md", kind: "skill", optional: true },
      { label: "unslop", path: "skills/unslop/SKILL.md", kind: "skill", optional: true },
      { label: "interview-prep", path: "project-instructions/interview-prep.md", kind: "instruction", optional: true },
    ],
    rules: ["rules/writing.md"],
  },
];
