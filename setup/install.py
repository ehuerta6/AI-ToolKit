#!/usr/bin/env python3
"""AI Toolkit setup CLI: install skill profiles, generate Codex agent TOMLs, and bootstrap projects."""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROFILES_PATH = Path(__file__).resolve().parent / "profiles.json"


def load_profiles() -> dict:
    return json.loads(PROFILES_PATH.read_text(encoding="utf-8"))


def cmd_list_profiles() -> int:
    data = load_profiles()
    print("Available AI Toolkit profiles:\n")
    for name, info in data["profiles"].items():
        skills = ", ".join(info["skills"])
        print(f"  {name:<12} {info['description']}")
        print(f"               skills ({len(info['skills'])}): {skills}\n")
    return 0


def cmd_install(profile: str, agent: str, scope: str, dry_run: bool) -> int:
    data = load_profiles()
    profiles = data["profiles"]
    if profile not in profiles:
        print(f"Unknown profile '{profile}'. Run --list-profiles to see options.", file=sys.stderr)
        return 1

    repo = data["repository"]
    skills = profiles[profile]["skills"]
    cmd = ["npx", "skills", "add", repo]
    if scope == "global":
        cmd.append("-g")
    cmd.extend(["-a", agent])
    for skill in skills:
        cmd.extend(["-s", skill])
    cmd.append("-y")

    printable = " ".join(cmd)
    if dry_run:
        print(printable)
        return 0

    print(f"Running: {printable}")
    return subprocess.call(cmd)


def cmd_generate_codex_agents(output_dir: Path, dry_run: bool) -> int:
    agents = sorted((ROOT / "agents").glob("*.md"))
    if not dry_run:
        output_dir.mkdir(parents=True, exist_ok=True)
    for agent_path in agents:
        stem = agent_path.stem
        lines = [line.strip() for line in agent_path.read_text(encoding="utf-8").splitlines() if line.strip()]
        description = next((line for line in lines if not line.startswith("#")), f"AI Toolkit {stem} agent")
        description = description.replace('"', '\\"')
        toml_body = (
            f'name = "{stem}"\n'
            f'description = "{description}"\n'
            f'developer_instructions = """\n'
            f'Load and follow the canonical agent instructions at:\n'
            f'{agent_path.resolve()}\n'
            f'"""\n'
        )
        dest = output_dir / f"{stem}.toml"
        if dry_run:
            print(f"[dry-run] Would write {dest}")
        else:
            dest.write_text(toml_body, encoding="utf-8")
            print(f"Wrote {dest}")
    return 0


def cmd_init_project(target_dir: Path, dry_run: bool) -> int:
    target_dir = target_dir.resolve()
    if not target_dir.exists():
        print(f"Target directory does not exist: {target_dir}", file=sys.stderr)
        return 1

    copies = [
        (ROOT / "templates" / "PULL_REQUEST.md", target_dir / ".github" / "PULL_REQUEST_TEMPLATE.md"),
        (ROOT / ".github" / "ISSUE_TEMPLATE" / "issue.yml", target_dir / ".github" / "ISSUE_TEMPLATE" / "issue.yml"),
        (ROOT / ".github" / "ISSUE_TEMPLATE" / "bug.yml", target_dir / ".github" / "ISSUE_TEMPLATE" / "bug.yml"),
    ]
    for src, dst in copies:
        if dst.exists():
            print(f"SKIP (already exists): {dst}")
            continue
        if dry_run:
            print(f"[dry-run] Would copy {src.relative_to(ROOT)} -> {dst}")
        else:
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
            print(f"ADD: {dst}")

    agents_md = target_dir / "AGENTS.md"
    if agents_md.exists():
        print(f"SKIP (already exists): {agents_md}")
    else:
        starter = (
            "# Project Agent Instructions\n\n"
            "Project-specific rules and decisions override reusable defaults.\n\n"
            "## Verification\n\n"
            "- Document the repository's actual lint, typecheck, test, and build commands here.\n\n"
            "## Conventions\n\n"
            "- Keep changes scoped to the active issue.\n"
            "- Never commit secrets or unverified claims.\n"
        )
        if dry_run:
            print(f"[dry-run] Would create starter {agents_md}")
        else:
            agents_md.write_text(starter, encoding="utf-8")
            print(f"ADD: {agents_md}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="AI Toolkit installer and project bootstrapper.")
    parser.add_argument("--list-profiles", action="store_true", help="List curated skill profiles.")
    parser.add_argument("--profile", help="Install a curated skill profile via npx skills.")
    parser.add_argument("--agent", default="codex", choices=["codex", "claude-code", "cursor", "gemini"], help="Target coding agent.")
    parser.add_argument("--scope", default="global", choices=["global", "project"], help="Installation scope.")
    parser.add_argument("--generate-codex-agents", metavar="DIR", help="Generate Codex TOML agent wrappers in DIR (e.g. ~/.codex/agents).")
    parser.add_argument("--init-project", metavar="DIR", help="Bootstrap minimal .github templates and AGENTS.md into an existing repo without overwriting.")
    parser.add_argument("--dry-run", action="store_true", help="Preview commands or file operations without executing.")
    args = parser.parse_args()

    if args.list_profiles:
        return cmd_list_profiles()
    if args.profile:
        return cmd_install(args.profile, args.agent, args.scope, args.dry_run)
    if args.generate_codex_agents:
        return cmd_generate_codex_agents(Path(args.generate_codex_agents).expanduser(), args.dry_run)
    if args.init_project:
        return cmd_init_project(Path(args.init_project).expanduser(), args.dry_run)

    parser.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
