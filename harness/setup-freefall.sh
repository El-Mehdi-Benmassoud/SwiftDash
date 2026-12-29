#!/bin/bash
#
# setup-freefall.sh - Set up Freefall MCP and Playwright for SwiftDash design review
#
# Installs/probes:
#   - Xvfb (virtual framebuffer for headless browser testing)
#   - Playwright (via npx, already available)
#   - Freefall MCP (via /home/opc/.local/bin/freefall)
#
# Usage: harness/setup-freefall.sh
#

set -euo pipefail

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info()  { echo -e "${BLUE}[INFO]${NC}  $*"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
log_error() { echo -e "\033[0;31m[ERROR]${NC} $*"; }

ROOT="/data/deliveryApp"

echo "========================================="
echo "SwiftDash Freefall + Playwright Setup"
echo "========================================="

# 1. Check/install Xvfb (optional)
log_info "Checking Xvfb..."
if command -v Xvfb &> /dev/null; then
    log_success "Xvfb already installed: $(Xvfb -version 2>&1 | head -1)"
else
    log_warn "Xvfb not found. Playwright will run in headless mode without Xvfb."
    if command -v apt-get &> /dev/null; then
        log_info "Attempting apt-get install of Xvfb (optional)..."
        apt-get update -qq 2>/dev/null && apt-get install -y -qq xvfb 2>&1 | tail -3 || true
        if command -v Xvfb &> /dev/null; then
            log_success "Xvfb installed successfully"
        else
            log_warn "Xvfb install failed - continuing in headless mode"
        fi
    else
        log_warn "apt-get not available - continuing in headless mode"
    fi
fi

# 2. Check Playwright
log_info "Checking Playwright..."
PLAYWRIGHT_VERSION_OUTPUT=$(npx playwright --version 2>&1 || true)
PLAYWRIGHT_VERSION=$(echo "$PLAYWRIGHT_VERSION_OUTPUT" | grep -oP 'Version \K[\d.]+' || echo "unknown")
if [ "$PLAYWRIGHT_VERSION" != "unknown" ]; then
    log_success "Playwright available: $PLAYWRIGHT_VERSION"
else
    log_warn "Playwright version could not be parsed, but npx playwright is available"
    PLAYWRIGHT_VERSION="available (version unknown)"
fi

# 3. Check Freefall MCP
log_info "Checking Freefall MCP..."
if [ -x /home/opc/.local/bin/freefall ]; then
    log_success "Freefall MCP available: /home/opc/.local/bin/freefall"
    FREEFALL_VERSION=$(/home/opc/.local/bin/freefall --version 2>&1 | head -1 || echo "version unknown")
    log_info "Freefall version: $FREEFALL_VERSION"
else
    log_warn "Freefall MCP not found at /home/opc/.local/bin/freefall"
    log_warn "Freefall-dependent features will be unavailable."
    log_warn "Playwright will be used as fallback."
fi

# 4. Verify design-audit.mjs
log_info "Checking design-audit.mjs..."
if [ -f "$ROOT/.claude/scripts/design-audit.mjs" ]; then
    log_success "design-audit.mjs found"
else
    log_error "design-audit.mjs not found"
    exit 1
fi

# 5. Verify search.py
log_info "Checking search.py..."
if [ -f "$ROOT/.claude/scripts/search.py" ]; then
    log_success "search.py found"
else
    log_error "search.py not found"
    exit 1
fi

# 6. Verify skill-router
log_info "Checking skill-router..."
if [ -f "$ROOT/.claude/scripts/skill_router.py" ]; then
    log_success "skill_router.py found"
    # Build index
    log_info "Building skill index..."
    python3 "$ROOT/.claude/scripts/skill_router.py" index 2>&1 | tail -2
else
    log_error "skill_router.py not found"
    exit 1
fi

echo ""
log_success "Freefall + Playwright setup complete"
log_info "Available tools:"
log_info "  - Playwright: $(npx playwright --version 2>&1 | head -1)"
log_info "  - Freefall: $(/home/opc/.local/bin/freefall --version 2>&1 | head -1 || echo 'not available')"
log_info "  - Xvfb: $(command -v Xvfb &> /dev/null && echo 'available' || echo 'not available (headless mode)')"
log_info "  - design-audit.mjs: available"
log_info "  - search.py: available"
log_info "  - skill_router.py: available"
