# GitHub

Stable Git and GitHub conventions.

Use the `github-flow` skill for the procedural workflow.

Project-specific Git rules may override these defaults.

## Changes

Keep each logical change focused.

Do not mix unrelated work into the same commit or pull request.

## Branches

For normal collaborative repositories, prefer short-lived branches from the latest `main`.

For issue work, use `type/number-short-description`, for example `feat/143-reject-expired-reset-links`. Omit the number when there is no issue.

Common prefixes:

- `feat/`
- `fix/`
- `docs/`
- `refactor/`
- `chore/`
- `ci/`

A repository may explicitly choose direct work on `main`, especially for personal configuration or low-risk repositories.

Respect that project decision.

## Commits

Use Conventional Commit-style messages and match the PR title’s area when applicable, for example `feat(auth): reject expired reset links`.

Examples:

- `feat: add session controls`
- `fix: prevent duplicate events`
- `docs: clarify setup workflow`
- `refactor: simplify state handling`
- `chore: update tooling`

Commits should describe what changed, not narrate the development process.

## Issues

Title new issues `Area: Action + description`, for example `Auth: Reject expired reset links`. Describe the outcome, link its source when available and give observable acceptance criteria. Use native dependency links where possible.

Read the full issue and relevant comments before implementation.

Before starting implementation on an issue, check open PRs to confirm no implementation is already in progress.

Treat accepted scope and acceptance criteria as constraints.

Do not silently expand the issue.

## Pull requests

Use the same type, scope and vocabulary as the main change in the PR title.

A PR should make it easy to understand:

- the problem;
- the change;
- how it was verified;
- material decisions or limitations.

Link implementation issues with:

`Closes #<issue-number>`

Reference related non-closing issues or concurrent PRs explicitly (for example, `Related to #<number>` or `Depends on #<number>`) so humans and agents keep full traceability.

Do not duplicate the entire issue body.

## Verification claims

Never state that a check passed unless it actually ran successfully.

Report checks that were:

- passed;
- failed;
- skipped;
- unavailable.

## Merge

For collaborative repositories, prefer Squash and Merge unless the project says otherwise.

Do not merge work unless the user or repository workflow grants that authority.

## Repository hygiene

Never intentionally commit:

- credentials;
- API keys;
- tokens;
- private keys;
- secrets;
- local environment files containing sensitive values;
- accidental editor or generated files.

Respect `.gitignore`.
