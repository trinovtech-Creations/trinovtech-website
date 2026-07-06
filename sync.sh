#!/usr/bin/env bash
#
# sync.sh — check the repo state and pull the latest changes before you
#           start development.
#
# Usage:
#   ./sync.sh
#
set -euo pipefail

cd "$(dirname "$0")"

# Make sure we're inside a git repo
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Error: not a git repository." >&2
  exit 1
fi

BRANCH="$(git branch --show-current)"
echo "==> Branch: $BRANCH"

# 1. Warn about local uncommitted changes and offer to stash them
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo ""
  echo "==> You have local uncommitted changes:"
  git status --short
  echo ""
  read -r -p "Stash them before updating? [y/N] " ANS
  if [ "$ANS" = "y" ] || [ "$ANS" = "Y" ]; then
    git stash push -u -m "sync.sh auto-stash"
    STASHED=1
    echo "==> Changes stashed. Restore later with: git stash pop"
  else
    echo "Aborting — commit or stash your changes first." >&2
    exit 1
  fi
fi

# 2. Fetch the latest from the remote
echo ""
echo "==> Fetching from origin..."
git fetch --prune origin

# 3. Compare local vs remote for this branch
UPSTREAM="origin/$BRANCH"
if ! git rev-parse --verify --quiet "$UPSTREAM" >/dev/null; then
  echo "==> No remote branch '$UPSTREAM' — nothing to pull. You're set."
  exit 0
fi

BEHIND="$(git rev-list --count "HEAD..$UPSTREAM")"
AHEAD="$(git rev-list --count "$UPSTREAM..HEAD")"

if [ "$BEHIND" -eq 0 ]; then
  echo "==> Already up to date with $UPSTREAM."
else
  echo "==> $BEHIND new commit(s) on $UPSTREAM. Pulling..."
  # Rebase keeps your local commits (if any) on top of the incoming ones
  git pull --rebase origin "$BRANCH"
  echo "==> Updated to latest $UPSTREAM."
fi

if [ "$AHEAD" -gt 0 ]; then
  echo "==> Note: you have $AHEAD local commit(s) not yet pushed."
fi

# 4. Remind about a stash if we made one
if [ "${STASHED:-0}" -eq 1 ]; then
  echo ""
  echo "==> Reminder: you stashed changes earlier. Restore with: git stash pop"
fi

echo ""
echo "==> Ready to start development."
