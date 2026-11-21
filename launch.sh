#!/usr/bin/env bash
# ==============================================================================
# Program: launch.sh
# Programmer: Ethan-da-Tech-Wizard
# Last Modified: November 21, 2026
# Purpose: One-click local launcher for Universal Schema Converter Studio.
#          Opens index.html directly in the default web browser across
#          macOS, Linux, and Windows/WSL with optional --serve HTTP mode.
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET_FILE="${SCRIPT_DIR}/index.html"

if [[ ! -f "${TARGET_FILE}" ]]; then
    echo "[-] Error: ${TARGET_FILE} not found." >&2
    exit 1
fi

echo "=========================================================="
echo " ⚡ Universal Schema Converter Studio"
echo "=========================================================="

if [[ "${1:-}" == "--serve" ]]; then
    PORT="${2:-8088}"
    echo "[*] Serving on http://127.0.0.1:${PORT}/ ..."
    echo "[*] Press Ctrl+C to terminate server."
    cd "${SCRIPT_DIR}"
    python3 -m http.server "${PORT}"
    exit 0
fi

echo "[*] Opening ${TARGET_FILE} in default browser..."

if [[ "$OSTYPE" == "darwin"* ]]; then
    open "${TARGET_FILE}"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    if command -v xdg-open >/dev/null 2>&1; then
        xdg-open "${TARGET_FILE}"
    else
        echo "[-] Could not find xdg-open. Open ${TARGET_FILE} manually in your browser."
    fi
else
    echo "[-] Unrecognized platform. Please open ${TARGET_FILE} manually."
fi

echo "[+] Done. Enjoy converting schemas!"
