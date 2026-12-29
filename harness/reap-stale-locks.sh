#!/bin/bash
#
# reap-stale-locks.sh - Remove stale lock files older than TTL
# Usage: reap-stale-locks.sh [ttl_seconds]
#

set -euo pipefail

LOCK_DIR="/data/deliveryApp/current_tasks"
TTL_SECONDS="${1:-300}"  # Default 5 minutes

mkdir -p "$LOCK_DIR"

if [ ! -d "$LOCK_DIR" ]; then
    echo "No lock directory found"
    exit 0
fi

REAPED=0
NOW=$(date +%s)

for lock_file in "$LOCK_DIR"/*.lock; do
    [ -e "$lock_file" ] || continue
    LOCK_TIME=$(cat "$lock_file" 2>/dev/null || echo 0)
    AGE=$((NOW - LOCK_TIME))

    if [ "$AGE" -ge "$TTL_SECONDS" ]; then
        TASK_ID=$(basename "$lock_file" .lock)
        echo "Reaping stale lock: $TASK_ID (age: ${AGE}s)"
        rm -f "$lock_file"
        REAPED=$((REAPED + 1))
    fi
done

echo "Reaped $REAPED stale lock(s)"
exit 0
