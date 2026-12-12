#!/usr/bin/env python3
"""Automatic Issue & PR linking and in-progress detection for GitHub Actions (Issue #114).

Uses only the Python standard library and GITHUB_TOKEN (no external API keys).
Posts or updates a single idempotent comment when actionable links or conflicts
are found; never closes issues or mutates PR/issue bodies automatically.
"""

from __future__ import annotations

import json
import os
import re
import sys
from typing import Any
from urllib.error import HTTPError
from urllib.request import Request, urlopen

MARKER = "<!-- ai-toolkit-auto-link -->"
STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
    "in", "is", "it", "its", "of", "on", "or", "that", "the", "to", "was", "were",
    "will", "with", "this", "these", "those", "we", "our", "you", "your", "not",
    "but", "if", "when", "how", "what", "why", "all", "can", "should", "must",
    "add", "fix", "update", "change", "issue", "pull", "request", "pr", "feature",
    "de", "la", "el", "en", "y", "que", "los", "las", "un", "una", "para", "con",
    "por", "del", "al", "se", "su", "sus", "como", "mas", "pero", "si", "no",
}

CLOSING_RE = re.compile(
    r"\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)\b", re.IGNORECASE
)
REF_RE = re.compile(r"(?<![/\w])#(\d+)\b")


def github_request(
    method: str,
    url: str,
    token: str,
    payload: dict[str, Any] | None = None,
) -> Any:
    headers = {
        "Accept": "application/vnd.github+json",
        "Authorization": f"Bearer {token}",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "ai-toolkit-auto-link",
    }
    data = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = Request(url, data=data, headers=headers, method=method)
    try:
        with urlopen(req, timeout=20) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else None
    except HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"GitHub API {method} {url} failed ({exc.code}): {body}") from exc


def tokenize(text: str) -> set[str]:
    words = re.findall(r"[a-z0-9][a-z0-9_-]{2,}", (text or "").lower())
    return {w for w in words if w not in STOPWORDS and not w.isdigit()}


def similarity_score(title_a: str, body_a: str, title_b: str, body_b: str) -> float:
    ta, tb = tokenize(title_a), tokenize(title_b)
    ba, bb = tokenize(body_a), tokenize(body_b)
    all_a, all_b = ta | ba, tb | bb
    if not all_a or not all_b:
        return 0.0
    title_overlap = len(ta & tb) / max(1, len(ta | tb))
    full_overlap = len(all_a & all_b) / max(1, len(all_a | all_b))
    # Weight title matches more heavily to reduce noisy body-only matches.
    return round(0.65 * title_overlap + 0.35 * full_overlap, 3)


def extract_refs(text: str) -> tuple[set[int], set[int]]:
    closing = {int(m) for m in CLOSING_RE.findall(text or "")}
    mentioned = {int(m) for m in REF_RE.findall(text or "")}
    return closing, mentioned


def upsert_comment(
    api_base: str, repo: str, number: int, body: str, token: str, dry_run: bool
) -> None:
    comments_url = f"{api_base}/repos/{repo}/issues/{number}/comments?per_page=100"
    comments = github_request("GET", comments_url, token) or []
    existing = next((c for c in comments if MARKER in (c.get("body") or "")), None)

    if dry_run:
        action = "UPDATE" if existing else "CREATE"
        print(f"[dry-run] Would {action} comment on #{number}:\n{body}")
        return

    if existing:
        if (existing.get("body") or "").strip() == body.strip():
            print(f"Comment on #{number} already up to date.")
            return
        patch_url = f"{api_base}/repos/{repo}/issues/comments/{existing['id']}"
        github_request("PATCH", patch_url, token, {"body": body})
        print(f"Updated auto-link comment on #{number}.")
    else:
        post_url = f"{api_base}/repos/{repo}/issues/{number}/comments"
        github_request("POST", post_url, token, {"body": body})
        print(f"Posted auto-link comment on #{number}.")


def build_pr_report(
    pr: dict[str, Any],
    pr_files: set[str],
    open_issues: list[dict[str, Any]],
    open_prs: list[dict[str, Any]],
) -> str | None:
    pr_num = pr["number"]
    pr_title = pr.get("title") or ""
    pr_body = pr.get("body") or ""
    closing_refs, mentioned_refs = extract_refs(f"{pr_title}\n{pr_body}")
    all_refs = closing_refs | mentioned_refs

    sections: list[str] = []

    # 1. Detect if any referenced issue already has another open PR implementing it.
    conflicts: list[str] = []
    for other in open_prs:
        if other["number"] == pr_num:
            continue
        other_closing, other_mentioned = extract_refs(
            f"{other.get('title', '')}\n{other.get('body', '')}"
        )
        shared_closing = (closing_refs & (other_closing | other_mentioned)) | (
            all_refs & other_closing
        )
        for issue_num in sorted(shared_closing):
            conflicts.append(
                f"- Issue #{issue_num} is also referenced by open PR #{other['number']} ({other['title']})."
            )
    if conflicts:
        sections.append("### Potential overlap / in-progress implementation\n" + "\n".join(conflicts))

    # 2. Suggest matching open issues when no closing link exists (or additional strong matches).
    issue_matches: list[tuple[float, dict[str, Any]]] = []
    for issue in open_issues:
        if issue["number"] in all_refs:
            continue
        score = similarity_score(pr_title, pr_body, issue.get("title", ""), issue.get("body", ""))
        if score >= 0.25:
            issue_matches.append((score, issue))
    issue_matches.sort(key=lambda item: item[0], reverse=True)

    if not closing_refs and issue_matches:
        lines = [
            f"- #{item['number']} — {item['title']} (match `{score:.2f}`)"
            for score, item in issue_matches[:5]
        ]
        sections.append(
            "### Suggested open issues to link\n"
            "No `Closes #<issue>` reference was detected in this PR. Consider linking if applicable:\n"
            + "\n".join(lines)
        )
    elif issue_matches:
        top = [(s, i) for s, i in issue_matches[:3] if s >= 0.35]
        if top:
            lines = [
                f"- #{item['number']} — {item['title']} (match `{score:.2f}`)"
                for score, item in top
            ]
            sections.append("### Possibly related open issues\n" + "\n".join(lines))

    # 3. Related open PRs (shared files or high text overlap).
    related_prs: list[str] = []
    for other in open_prs:
        if other["number"] == pr_num:
            continue
        other_files = other.get("_files", set())
        shared_files = sorted(pr_files & other_files)
        score = similarity_score(pr_title, pr_body, other.get("title", ""), other.get("body", ""))
        if shared_files:
            preview = ", ".join(f"`{f}`" for f in shared_files[:3])
            extra = f" (+{len(shared_files) - 3} more)" if len(shared_files) > 3 else ""
            related_prs.append(
                f"- PR #{other['number']} — {other['title']} (shared files: {preview}{extra})"
            )
        elif score >= 0.35:
            related_prs.append(
                f"- PR #{other['number']} — {other['title']} (topic match `{score:.2f}`)"
            )
    if related_prs:
        sections.append("### Related open PRs\n" + "\n".join(related_prs[:5]))

    if not sections:
        return None

    return (
        f"{MARKER}\n"
        "## Automatic Traceability Check\n\n"
        + "\n\n".join(sections)
        + "\n\n_Advisory check only — review before linking or closing._"
    )


def build_issue_report(
    issue: dict[str, Any],
    open_issues: list[dict[str, Any]],
    open_prs: list[dict[str, Any]],
) -> str | None:
    issue_num = issue["number"]
    title = issue.get("title") or ""
    body = issue.get("body") or ""
    sections: list[str] = []

    # 1. Detect open PRs already referencing or closely matching this issue.
    in_progress: list[str] = []
    for pr in open_prs:
        closing, mentioned = extract_refs(f"{pr.get('title', '')}\n{pr.get('body', '')}")
        score = similarity_score(title, body, pr.get("title", ""), pr.get("body", ""))
        if issue_num in (closing | mentioned):
            in_progress.append(f"- PR #{pr['number']} — {pr['title']} (explicit reference)")
        elif score >= 0.35:
            in_progress.append(f"- PR #{pr['number']} — {pr['title']} (topic match `{score:.2f}`)")
    if in_progress:
        sections.append("### Open PRs potentially addressing this issue\n" + "\n".join(in_progress[:5]))

    # 2. Detect related or potentially duplicate open issues.
    related_issues: list[tuple[float, dict[str, Any]]] = []
    for other in open_issues:
        if other["number"] == issue_num:
            continue
        score = similarity_score(title, body, other.get("title", ""), other.get("body", ""))
        if score >= 0.30:
            related_issues.append((score, other))
    related_issues.sort(key=lambda item: item[0], reverse=True)

    if related_issues:
        lines = []
        for score, item in related_issues[:5]:
            tag = "possible duplicate" if score >= 0.55 else "related"
            lines.append(f"- #{item['number']} — {item['title']} ({tag}, `{score:.2f}`)")
        sections.append("### Related open issues\n" + "\n".join(lines))

    if not sections:
        return None

    return (
        f"{MARKER}\n"
        "## Automatic Traceability Check\n\n"
        + "\n\n".join(sections)
        + "\n\n_Advisory check only — confirm before marking duplicates or dependencies._"
    )


def main() -> int:
    dry_run = "--dry-run" in sys.argv
    token = os.environ.get("GITHUB_TOKEN", "")
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    event_name = os.environ.get("GITHUB_EVENT_NAME", "")
    event_path = os.environ.get("GITHUB_EVENT_PATH", "")
    api_base = os.environ.get("GITHUB_API_URL", "https://api.github.com")

    if not (token and repo and event_name and event_path):
        print("Missing required GitHub Actions environment variables; exiting cleanly.")
        return 0

    with open(event_path, encoding="utf-8") as fh:
        event = json.load(fh)

    raw_issues = github_request(
        "GET", f"{api_base}/repos/{repo}/issues?state=open&per_page=100", token
    ) or []
    open_issues = [item for item in raw_issues if "pull_request" not in item]
    open_prs = github_request(
        "GET", f"{api_base}/repos/{repo}/pulls?state=open&per_page=100", token
    ) or []

    if event_name.startswith("pull_request"):
        pr = event.get("pull_request")
        if not pr or pr.get("state") != "open":
            return 0
        pr_files_raw = github_request(
            "GET",
            f"{api_base}/repos/{repo}/pulls/{pr['number']}/files?per_page=100",
            token,
        ) or []
        pr_files = {f["filename"] for f in pr_files_raw}
        for other in open_prs:
            if other["number"] == pr["number"]:
                continue
            files = github_request(
                "GET",
                f"{api_base}/repos/{repo}/pulls/{other['number']}/files?per_page=100",
                token,
            ) or []
            other["_files"] = {f["filename"] for f in files}
        report = build_pr_report(pr, pr_files, open_issues, open_prs)
        if report:
            upsert_comment(api_base, repo, pr["number"], report, token, dry_run)
        else:
            print(f"No actionable traceability suggestions for PR #{pr['number']}.")
    elif event_name == "issues":
        issue = event.get("issue")
        if not issue or issue.get("state") != "open":
            return 0
        report = build_issue_report(issue, open_issues, open_prs)
        if report:
            upsert_comment(api_base, repo, issue["number"], report, token, dry_run)
        else:
            print(f"No actionable traceability suggestions for Issue #{issue['number']}.")

    return 0


if __name__ == "__main__":
    sys.exit(main())
