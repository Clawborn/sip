#!/usr/bin/env bash
set -euo pipefail

export PATH="$HOME/.local/bin:/opt/homebrew/bin:$PATH"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> 1/5 检查 Rust (>= 1.97) 与 CMake..."
RUST_VER="$(rustc --version | awk '{print $2}')"
RUST_MINOR="$(echo "$RUST_VER" | cut -d. -f2)"
if [[ "${RUST_MINOR:-0}" -lt 97 ]]; then
  echo "当前 Rust 为 $RUST_VER，正在通过 Homebrew 升级..."
  brew upgrade rust
fi
if ! command -v cmake >/dev/null 2>&1; then
  echo "未检测到 cmake，正在通过 Homebrew 安装..."
  brew install cmake
fi

echo "==> 2/5 检查 NSH 0.9.0..."
if ! command -v nsh >/dev/null 2>&1; then
  NSH_VERSION=v0.9.0 curl -fsSL https://nsh.dev/install.sh | sh
fi
nsh --version

echo "==> 3/5 类型检查与 Rust 编译测试..."
nsh check
cargo test --manifest-path ext/sip-native/Cargo.toml

echo "==> 4/5 打包 macOS Release 应用..."
nsh package --target macos

APP_SRC="$(find "$ROOT_DIR/.nsh/out" -maxdepth 2 -name '*.app' -type d | head -n 1)"
if [[ -z "${APP_SRC:-}" || ! -d "$APP_SRC" ]]; then
  echo "未在 .nsh/out 中找到生成的 .app 包，请检查上方日志。" >&2
  exit 1
fi

TARGET_APP="/Applications/Sip Studio.app"
echo "==> 5/5 安装到 $TARGET_APP（与原版 /Applications/Sip.app 互不冲突，共享同一份本地书库与订阅数据）..."
osascript -e 'tell application "Sip Studio" to quit' 2>/dev/null || true
sleep 1
rm -rf "$TARGET_APP"
cp -R "$APP_SRC" "$TARGET_APP"
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$TARGET_APP"
open "$TARGET_APP"

echo "✅ 完成！Sip Studio 已安装并启动。"
