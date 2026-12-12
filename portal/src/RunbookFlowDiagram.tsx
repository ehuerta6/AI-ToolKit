import { ArrowRight } from "lucide-react";

type RunbookFlowProps = {
  kind: "readme" | "workflows";
  onJumpCategory?: (category: "skills" | "agents" | "rules" | "templates" | "project-instructions") => void;
  onJumpAnchor?: (anchor: string) => void;
  onOpenPlaybooks?: () => void;
};

export default function RunbookFlowDiagram({
  kind,
  onJumpCategory,
  onJumpAnchor,
  onOpenPlaybooks,
}: RunbookFlowProps) {
  if (kind === "readme") {
    const layers: Array<{
      id: "skills" | "agents" | "rules" | "templates" | "project-instructions";
      label: string;
      note: string;
    }> = [
      { id: "skills", label: "Skills", note: "repeatable workflows" },
      { id: "agents", label: "Agents", note: "focused roles" },
      { id: "rules", label: "Rules", note: "stable constraints" },
      { id: "templates", label: "Templates", note: "artifact starting points" },
      { id: "project-instructions", label: "Project Instructions", note: "multi-chat context" },
    ];

    return (
      <div className="runbook-diagram-card" role="region" aria-label="Repository responsibilities and precedence">
        <div className="runbook-diagram-header">
          <span className="playbook-signal">PRECEDENCE & ARCHITECTURE MAP</span>
          <strong>Project-specific decisions always take precedence over reusable configuration.</strong>
        </div>
        <div className="playbook-steps">
          <span className="playbook-step-wrap">
            <span className="step-chip step-static">
              <span className="step-kind">1st</span>
              <span>Project-specific decisions</span>
            </span>
            <ArrowRight size={13} className="step-arrow" aria-hidden="true" />
          </span>
          <span className="playbook-step-wrap">
            <button
              className="step-chip"
              onClick={() => onOpenPlaybooks?.()}
              title="Open interactive Playbooks"
            >
              <span className="step-kind">route</span>
              <span>README + WORKFLOWS / Playbooks</span>
            </button>
            <ArrowRight size={13} className="step-arrow" aria-hidden="true" />
          </span>
          <span className="step-chip step-static">
            <span className="step-kind">adopt</span>
            <span>Only what fits the repo</span>
          </span>
        </div>
        <div className="runbook-diagram-grid">
          {layers.map((layer) => (
            <button
              key={layer.id}
              className="runbook-route-pill"
              onClick={() => onJumpCategory?.(layer.id)}
            >
              <strong>{layer.label}</strong>
              <span>{layer.note}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const routes = [
    { label: "Assess an idea", target: "Project viability", anchor: "project-viability" },
    { label: "Debate / Deep research", target: "Adversarial & Research", anchor: "workflow-playbooks-end-to-end-recipes" },
    { label: "Start a defined product", target: "Product defined", anchor: "product-defined-project-not-started" },
    { label: "Implement an issue", target: "One approved issue", anchor: "one-approved-issue" },
    { label: "Debug a bug", target: "Bug investigation", anchor: "bug" },
    { label: "Adopt / Audit AI setup", target: "Adoption & Maintenance", anchor: "existing-project-adoption" },
  ];

  return (
    <div className="runbook-diagram-card" role="region" aria-label="Interactive workflow entry router">
      <div className="runbook-diagram-header">
        <span className="playbook-signal">SCENARIO ENTRY ROUTER</span>
        <strong>Pick the entry point that matches the work in front of you — or open all 18 interactive Playbooks.</strong>
      </div>
      <div className="runbook-diagram-grid">
        {routes.map((route) => (
          <button
            key={route.anchor}
            className="runbook-route-pill"
            onClick={() => onJumpAnchor?.(route.anchor)}
          >
            <span className="route-cue">{route.label}</span>
            <strong>
              {route.target} <ArrowRight size={12} aria-hidden="true" />
            </strong>
          </button>
        ))}
      </div>
      {onOpenPlaybooks && (
        <div className="runbook-diagram-footer">
          <button className="copy-button" onClick={onOpenPlaybooks}>
            Open interactive Runbooks & Playbooks <ArrowRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
}
