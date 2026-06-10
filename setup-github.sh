#!/usr/bin/env bash
# Run after: gh auth login -h github.com
set -euo pipefail

REPO_NAME="product-management-dashboard"
BRANCH="main"

echo "Checking GitHub authentication..."
gh auth status

# Re-init git locally if .git is missing or broken
if [ ! -d .git ] && [ ! -L .git ]; then
  git init -b "$BRANCH"
  git add index.html style.css script.js README.md setup-github.sh
  git commit -m "Add Product Management Dashboard student demo."
fi

echo "Creating GitHub repo and pushing..."
gh repo create "$REPO_NAME" \
  --public \
  --source=. \
  --remote=origin \
  --push \
  --description "Vanilla JS Product Management Dashboard — student demo with localStorage and dark mode"

OWNER=$(gh api user --jq .login)

echo "Enabling GitHub Pages (deploy from / on $BRANCH)..."
gh api "repos/${OWNER}/${REPO_NAME}/pages" -X POST \
  -f build_type=legacy \
  -f "source[branch]=${BRANCH}" \
  -f "source[path]=/"

echo ""
echo "Done!"
echo "Repository: https://github.com/${OWNER}/${REPO_NAME}"
echo "GitHub Pages: https://${OWNER}.github.io/${REPO_NAME}/"
echo ""
echo "Note: Pages may take 1–2 minutes to become available."
