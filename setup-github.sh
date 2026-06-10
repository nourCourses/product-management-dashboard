#!/usr/bin/env bash
# Run after: gh auth login -h github.com  (as nourCourses)
set -euo pipefail

REPO_URL="https://github.com/nourCourses/product-management-dashboard.git"
REPO_NAME="product-management-dashboard"
OWNER="nourCourses"
BRANCH="main"

echo "Checking GitHub authentication..."
gh auth status

# Ensure remote points to the correct repo
if git remote get-url origin &>/dev/null; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

echo "Pushing to ${REPO_URL}..."
git push -u origin "$BRANCH"

echo "Enabling GitHub Pages (deploy from / on $BRANCH)..."
gh api "repos/${OWNER}/${REPO_NAME}/pages" -X POST \
  -f build_type=legacy \
  -f "source[branch]=${BRANCH}" \
  -f "source[path]=/" \
  2>/dev/null || echo "Pages may already be enabled — check repo Settings → Pages."

echo ""
echo "Done!"
echo "Repository: https://github.com/${OWNER}/${REPO_NAME}"
echo "GitHub Pages: https://${OWNER}.github.io/${REPO_NAME}/"
echo ""
echo "Note: Pages may take 1–2 minutes to become available."
