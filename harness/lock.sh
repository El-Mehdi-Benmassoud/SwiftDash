#!/bin/bash
#
# lock.sh - Acquire an exclusive lock on a current_task file
# Usage: lock.sh <task_id>
# Returns 0 if lock acquired, 1 if already locked
#

set -euo pipefail

TASK_ID="${1:?Usage: lock.sh <task_id>}"
LOCK_DIR="/data/deliveryApp/current_tasks"
LOCK_FILE="${LOCK_DIR}/${TASK_ID}.lock"
LOCK_TTL_SECONDS=300  # 5 minute TTL for stale lock detection

mkdir -p "$LOCK_DIR"

# Check if lock exists and is stale
if [ -f "$LOCK_FILE" ]; then
    LOCK_TIME=$(cat "$LOCK_FILE" 2>/dev/null || echo 0)
    CURRENT_TIME=$(date +%s)
    AGE=$((CURRENT_TIME - LOCK_TIME))

    if [ "$AGE" -lt "$LOCK_TTL_SECONDS" ]; then
        # Lock is still fresh - task is locked
        echo "LOCKED: Task $TASK_ID is locked (age: ${AGE}s)" >&2
        exit 1
    else
        # Lock is stale - remove it
        rm -f "$LOCK_FILE"
    fi
fi

# Create lock file with current timestamp
echo "$(date +%s)" > "$LOCK_FILE"
echo "LOCKED: Task $TASK_ID acquired lock" >&2
exit 0
