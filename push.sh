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

# Push, setting upstream automatically if this branch has none
if git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
  git push
else
  git push -u origin "$BRANCH"
fi

echo "==> Pushed to origin/$BRANCH"
