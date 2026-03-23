#!/usr/bin/env bash
# Setup script for VS Code and Claude Code on Linux
# Requirements: Node.js 22+, apt-based Linux distribution
set -euo pipefail

echo "=== VS Code + Claude Code Setup for Linux ==="

# Check Node.js
if ! command -v node &>/dev/null; then
  echo "ERROR: Node.js is required but not installed."
  echo "Install Node.js 22+ from https://nodejs.org/"
  exit 1
fi

NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VERSION" -lt 22 ]; then
  echo "ERROR: Node.js 22+ is required (found v$(node -v))"
  exit 1
fi
echo "[OK] Node.js $(node -v)"

# Install VS Code if not present
if ! command -v code &>/dev/null; then
  echo "Installing VS Code..."
  VSCODE_DEB="/tmp/vscode-linux.deb"
  curl -fSL -o "$VSCODE_DEB" "https://code.visualstudio.com/sha/download?build=stable&os=linux-deb-x64"
  sudo dpkg -i "$VSCODE_DEB" || sudo apt-get install -f -y
  rm -f "$VSCODE_DEB"
fi

# Verify VS Code version >= 1.98.0
VSCODE_VERSION=$(code --version 2>/dev/null | head -1 || true)
if [ -z "$VSCODE_VERSION" ]; then
  echo "ERROR: VS Code installation failed or could not determine version."
  exit 1
fi

VSCODE_MAJOR=$(echo "$VSCODE_VERSION" | cut -d. -f1)
VSCODE_MINOR=$(echo "$VSCODE_VERSION" | cut -d. -f2)
if [ "$VSCODE_MAJOR" -lt 1 ] || { [ "$VSCODE_MAJOR" -eq 1 ] && [ "$VSCODE_MINOR" -lt 98 ]; }; then
  echo "ERROR: VS Code 1.98.0+ is required (found $VSCODE_VERSION)"
  echo "Please update VS Code: https://code.visualstudio.com/download"
  exit 1
fi
echo "[OK] VS Code $VSCODE_VERSION"

# Install Claude Code
if ! command -v claude &>/dev/null; then
  echo "Installing Claude Code..."
  npm install -g @anthropic-ai/claude-code
fi
echo "[OK] Claude Code $(claude --version 2>/dev/null)"

# Claude Code automatically installs the VS Code extension when it detects
# a VS Code environment. Run 'claude' in the terminal to start.

echo ""
echo "=== Setup Complete ==="
echo "Run 'claude' in your terminal to start Claude Code."
echo "The VS Code extension will be installed automatically on first launch."
