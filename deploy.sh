#!/usr/bin/env bash
# 认证 GitHub 后，在本目录执行：./deploy.sh <仓库名>
set -euo pipefail

REPO="${1:-photo-portfolio}"

if ! gh auth status >/dev/null 2>&1; then
  echo "未登录 GitHub：请先执行 gh auth login，或用 gh auth login --with-token 粘贴令牌。"
  exit 1
fi

git init -q
git add .
git commit -q -m "Photo portfolio site" || true

OWNER="$(gh api user -q .login)"
echo "创建并推送仓库：$OWNER/$REPO"
gh repo create "$REPO" --source=. --public --push

echo "开启 GitHub Pages（main 分支 / 根目录）"
gh api "repos/$OWNER/$REPO/pages" \
  -f "source[branch]=main" \
  -f "source[path]=/" >/dev/null

echo "部署完成，站点地址：https://$OWNER.github.io/$REPO/"
