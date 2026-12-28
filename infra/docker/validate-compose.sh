#!/usr/bin/env bash
#
# validate-compose.sh — SwiftDash Docker Compose integration validation (I001)
#
# Validates the infra/docker-compose.yml stack (owned by T005) without
# modifying it. All validation artifacts live under infra/docker/ (I001 owned).
#
# Checks performed:
#   1. `docker compose -f infra/docker-compose.yml config` parses (exit 0)
#   2. Every service in the stack defines a healthcheck
#   3. Every service Dockerfile references a non-root USER
#   4. No hardcoded secrets in compose files or Dockerfiles (only ${VAR} refs)
#
# Usage (from repo root):
#   POSTGRES_PASSWORD=test123 EUREKA_ADMIN_PASSWORD=admin123 \
#       ./infra/docker/validate-compose.sh
#
set -euo pipefail

# Resolve repo root (script lives in infra/docker/, repo root is two levels up)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# script lives in infra/docker/; repo root is two levels up
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
cd "$REPO_ROOT"

COMPOSE_FILE="infra/docker-compose.yml"
INFRA_DIR="infra"

# Required env vars. Real secrets must never be committed; they are injected
# by CI / the operator at runtime (a test value is fine for local validation).
# Unset => fail fast, never silently fall back to a hardcoded value.
export POSTGRES_PASSWORD="${POSTGRES_PASSWORD:?POSTGRES_PASSWORD must be set (e.g. export POSTGRES_PASSWORD=test123)}"
export EUREKA_ADMIN_PASSWORD="${EUREKA_ADMIN_PASSWORD:?EUREKA_ADMIN_PASSWORD must be set (e.g. export EUREKA_ADMIN_PASSWORD=admin123)}"

FAILURES=0

log()  { printf '[validate][info] %s\n' "$*"; }
pass() { printf '[validate][ok]   %s\n' "$*"; }
fail() { printf '[validate][FAIL] %s\n' "$*"; FAILURES=$((FAILURES + 1)); }

echo "============================================================"
echo " SwiftDash Docker Compose integration validation (I001)"
echo "============================================================"
echo " compose file: $COMPOSE_FILE"
echo " repo root:    $REPO_ROOT"
echo

# ---------------------------------------------------------------------------
# Check 1: compose file parses
# ---------------------------------------------------------------------------
log "Parsing $COMPOSE_FILE ..."
if ! CONFIG_JSON=$(POSTGRES_PASSWORD="$POSTGRES_PASSWORD" \
                    EUREKA_ADMIN_PASSWORD="$EUREKA_ADMIN_PASSWORD" \
                    docker compose -f "$COMPOSE_FILE" config --format json 2>/dev/null); then
    fail "docker compose config failed to parse $COMPOSE_FILE"
    echo "Aborting: cannot continue without valid compose."
    exit 1
fi
pass "docker compose config parses ($COMPOSE_FILE)"

# ---------------------------------------------------------------------------
# Check 2: healthchecks present for all services
# ---------------------------------------------------------------------------
log "Checking healthchecks for all services ..."
SERVICE_COUNT=$(printf '%s' "$CONFIG_JSON" | jq '.services | keys | length')
SERVICES=$(printf '%s' "$CONFIG_JSON" | jq -r '.services | keys[]')
MISSING_HC=0
for svc in $SERVICES; do
    HC=$(printf '%s' "$CONFIG_JSON" | jq -r ".services[\"$svc\"].healthcheck // empty")
    if [ -z "$HC" ]; then
        fail "service '$svc' has no healthcheck defined"
        MISSING_HC=$((MISSING_HC + 1))
    fi
done
if [ "$MISSING_HC" -eq 0 ]; then
    pass "all $SERVICE_COUNT services define a healthcheck"
else
    fail "$MISSING_HC service(s) missing a healthcheck"
fi

# List the infra services explicitly for downstream visibility
INFRA_SVCS=$(printf '%s' "$CONFIG_JSON" | jq -r '.services | keys[]' | \
             grep -E '^(postgres-|kafka|redis|discovery-server|api-gateway)$' | sort | tr '\n' ' ')
log "infra services found: ${INFRA_SVCS:-<none>}"

# ---------------------------------------------------------------------------
# Check 3: non-root USER in every service Dockerfile
# ---------------------------------------------------------------------------
log "Checking non-root USER in service Dockerfiles ..."
# Dockerfiles referenced by build blocks (context is repo root, dockerfile path
# is relative to that context, e.g. infra/Dockerfile.service)
DOCKERFILES=$(printf '%s' "$CONFIG_JSON" | jq -r '
    .services | to_entries[] | select(.value.build != null) | .value.build.dockerfile
' | sort -u)
NONROOT_OK=1
for df in $DOCKERFILES; do
    df_path="$REPO_ROOT/$df"
    if [ ! -f "$df_path" ]; then
        fail "referenced Dockerfile not found: $df"
        NONROOT_OK=0
        continue
    fi
    # Must contain a USER instruction that is not root / 0
    if ! grep -Eq '^[[:space:]]*USER[[:space:]]+[^[:space:]]+' "$df_path"; then
        fail "Dockerfile '$df' has no USER instruction"
        NONROOT_OK=0
        continue
    fi
    if grep -Eq '^[[:space:]]*USER[[:space:]]+(root|0)([[:space:]:].*)?$' "$df_path"; then
        fail "Dockerfile '$df' runs as root (USER root/0 is forbidden)"
        NONROOT_OK=0
        continue
    fi
    pass "Dockerfile '$df' uses a non-root USER"
done
# Note: Dockerfile.api-gateway and Dockerfile.discovery-server are legacy,
# T005-owned files not referenced by the compose stack (compose builds every
# service from infra/Dockerfile.service via the SERVICE_NAME build arg). The
# authoritative non-root check above covers every image actually produced by
# the compose file.
if [ "$NONROOT_OK" -eq 1 ]; then
    pass "all compose-referenced Dockerfiles use a non-root USER"
fi

# ---------------------------------------------------------------------------
# Check 4: no hardcoded secrets in compose files or Dockerfiles
# ---------------------------------------------------------------------------
log "Scanning for hardcoded secrets in compose files and Dockerfiles ..."
SECRET_FILES=("$COMPOSE_FILE")
for df in "$INFRA_DIR"/Dockerfile*; do
    [ -f "$df" ] && SECRET_FILES+=("$df")
done
HARDCODED=0
for f in "${SECRET_FILES[@]}"; do
    [ -f "$f" ] || continue
    # Flag lines that assign a password/secret/token/api-key to a literal value
    # that is NOT a ${VAR} reference (${VAR}, ${VAR:?msg}, ${VAR:-default} are
    # references, not hardcoded secrets). Comments are ignored.
    HARDCODED_LINES=$(grep -nEi '(password|secret|token|api.?key)\s*[:=]' "$f" \
        | grep -vE '^\s*#' \
        | grep -vE '\$\{[^}]*\}' \
        | grep -vE ':\s*[[:space:]]*$' || true)
    if [ -n "$HARDCODED_LINES" ]; then
        while IFS= read -r line; do
            [ -n "$line" ] || continue
            fail "possible hardcoded secret in $f: $line"
            HARDCODED=$((HARDCODED + 1))
        done <<< "$HARDCODED_LINES"
    fi
done
if [ "$HARDCODED" -eq 0 ]; then
    pass "no hardcoded secrets found in compose files or Dockerfiles"
else
    fail "$HARDCODED possible hardcoded secret(s) found"
fi

# ---------------------------------------------------------------------------
# Summary
# ---------------------------------------------------------------------------
echo
echo "============================================================"
if [ "$FAILURES" -eq 0 ]; then
    echo " RESULT: ALL CHECKS PASSED"
    echo "============================================================"
    exit 0
else
    echo " RESULT: $FAILURES CHECK(S) FAILED"
    echo "============================================================"
    exit 1
fi
