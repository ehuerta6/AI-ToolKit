# Setup & Distribution CLI

This directory provides lightweight, zero-dependency Python tooling for installing curated skill profiles, generating Codex agent TOML wrappers, and bootstrapping minimal templates into new projects.

## List curated profiles

```sh
python3 setup/install.py --list-profiles
```

## Install a skill profile

Preview the exact `npx skills add` command first with `--dry-run`:

```sh
python3 setup/install.py --profile core --agent codex --dry-run
python3 setup/install.py --profile fullstack --agent claude-code
```

To try a single skill without installing it permanently (supported by `vercel-labs/skills`):

```sh
npx skills use ehuerta6/AI-ToolKit@grill-me --agent claude-code
```

## Generate Codex TOML agent definitions

Codex loads custom subagents from `~/.codex/agents/*.toml` or `.codex/agents/*.toml`. Generate wrappers pointing to this local checkout:

```sh
python3 setup/install.py --generate-codex-agents ~/.codex/agents --dry-run
```

## Bootstrap a project safely

Copy starter GitHub Issue/PR templates and a minimal `AGENTS.md` without overwriting existing files:

```sh
python3 setup/install.py --init-project /path/to/your-repo --dry-run
```
