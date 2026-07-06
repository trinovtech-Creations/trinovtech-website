#!/usr/bin/env bash
#
# push.sh — stage, commit, and push changes to GitHub.
#
# Usage:
#   ./push.sh "your commit message"
#   ./push.sh                # will prompt for a commit message
#
set -euo pipefail

cd "$(dirname "$0")"

# Make sure we're inside a git repo
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Error: not a git repository." >&2
  exit 1
fi

BRANCH="$(git branch --show-current)"

# Grab the commit message from the argument, or prompt for it
MSG="${1:-}"
if [ -z "$MSG" ]; then
  read -r -p "Commit message: " MSG
fi
if [ -z "$MSG" ]; then
  echo "Error: commit message cannot be empty." >&2
  exit 1
fi

echo "==> Branch: $BRANCH"

# Stage everything
git add -A

# Commit only if there is something staged
if git diff --cached --quiet; then
  echo "==> No changes to commit."
else
  git commit -m "$MSG"
  echo "==> Committed: $MSG"
fi

# Protect direct pushes to main
if [ "$BRANCH" = "main" ]; then
  echo "==> Error: direct pushes to 'main' are blocked by repository rules."
  echo "==> Create a feature branch, switch to it, then push from there:"
  echo "    git checkout -b <branch-name>"
  echo "    ./push.sh \"$MSG\""
  exit 1
fi

# Push, setting upstream automatically if this branch has none
if git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
  git push
else
  git push -u origin "$BRANCH"
fi

echo "==> Pushed to origin/$BRANCH"

# Base branch to open the PR against
BASE="main"

# Build a GitHub PR "compare" link from the origin remote URL.
# Handles both https and ssh remote formats.
REMOTE_URL="$(git remote get-url origin)"
SLUG="$(echo "$REMOTE_URL" \
  | sed -E 's#^git@[^:]+:##; s#^https?://[^/]+/##; s#\.git$##')"

if [ "$BRANCH" = "$BASE" ]; then
  echo "==> On '$BASE' — no PR needed."
else
  echo ""
  echo "==> Open a pull request ($BRANCH -> $BASE):"
  echo "    https://github.com/$SLUG/compare/$BASE...$BRANCH?expand=1"
fi
