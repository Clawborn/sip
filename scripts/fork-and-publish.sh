#!/usr/bin/env bash
set -euo pipefail

SIP_DIR="/Users/rain/.gemini/antigravity/scratch/sip"
SUBCAST_DIR="/Users/rain/.gemini/antigravity/scratch/subcast"

echo "==> 1/4 检查 GitHub CLI 登录状态..."
if ! gh auth status >/dev/null 2>&1; then
  echo "当前 gh 登录凭证已失效，正在启动 gh auth login..."
  gh auth login -h github.com
fi

GH_USER="$(gh api user -q .login)"
echo "当前 GitHub 账号：$GH_USER"

echo "==> 2/4 Fork joeseesun/subcast 并推送定制分支..."
gh repo fork joeseesun/subcast --clone=false --remote=false 2>/dev/null || true
cd "$SUBCAST_DIR"
git remote remove mine 2>/dev/null || true
git remote add mine "https://github.com/${GH_USER}/subcast.git"
git push -u mine custom/apple-minimal

echo "==> 3/4 Fork joeseesun/sip 并推送定制分支..."
gh repo fork joeseesun/sip --clone=false --remote=false 2>/dev/null || true
cd "$SIP_DIR"
git remote remove mine 2>/dev/null || true
git remote add mine "https://github.com/${GH_USER}/sip.git"
git push -u mine custom/apple-minimal

echo "==> 4/4 完成！"
echo "  SubCast Fork: https://github.com/${GH_USER}/subcast/tree/custom/apple-minimal"
echo "  Sip Fork:     https://github.com/${GH_USER}/sip/tree/custom/apple-minimal"
