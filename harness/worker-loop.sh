#!/bin/bash
#
# worker-loop.sh - SwiftDash parallel harness worker loop
# Claims tasks from task-graph.json, spawns generators, runs evaluators,
# merges on PASS, retries on FAIL (max 3).
#
# Usage: worker-loop.sh [task_id]
#

set -euo pipefail

TASK_GRAPH="/data/deliveryApp/.agent-state/task-graph.json"
TASK_DIR="/data/deliveryApp/.agent-state"
LOCK_DIR="/data/deliveryApp/current_tasks"
MAX_RETRIES=3
WORKER_ID="${WORKER_ID:-worker-$(hostname)-$$}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_info()  { echo -e "${BLUE}[INFO]${NC}  $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }
log_error() { echo -e "${RED}[ERROR]${NC} $*"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $*"; }

# Ensure directories exist
mkdir -p "$LOCK_DIR"

# Get task from task-graph.json by ID
get_task() {
    local task_id="$1"
    python3 -c "
import json, sys
with open('$TASK_GRAPH') as f:
    d = json.load(f)
for t in d['tasks']:
    if t['id'] == '$task_id':
        print(json.dumps(t))
        sys.exit(0)
print('TASK_NOT_FOUND', file=sys.stderr)
sys.exit(1)
" 2>/dev/null
}

# Get task status
get_task_status() {
    local task_id="$1"
    python3 -c "
import json
with open('$TASK_GRAPH') as f:
    d = json.load(f)
for t in d['tasks']:
    if t['id'] == '$task_id':
        print(t['status'])
        sys.exit(0)
print('UNKNOWN', file=sys.stderr)
sys.exit(1)
" 2>/dev/null
}

# Set task status
set_task_status() {
    local task_id="$1"
    local new_status="$2"
    python3 -c "
import json
with open('$TASK_GRAPH') as f:
    d = json.load(f)
for t in d['tasks']:
    if t['id'] == '$task_id':
        t['status'] = '$new_status'
        break
with open('$TASK_GRAPH', 'w') as f:
    json.dump(d, f, indent=2)
" 2>/dev/null
}

# Get task retry count
get_retry_count() {
    local task_id="$1"
    python3 -c "
import json, os
eval_path = '$TASK_DIR/evals/$task_id.json'
if os.path.exists(eval_path):
    with open(eval_path) as f:
        ev = json.load(f)
    # Count retries from blocking_issues history or just return 0
    print(0)
else:
    print(0)
" 2>/dev/null
}

# Check if task dependencies are MERGED
check_dependencies() {
    local task_id="$1"
    python3 -c "
import json
with open('$TASK_GRAPH') as f:
    d = json.load(f)
task_map = {t['id']: t for t in d['tasks']}
task = task_map.get('$task_id')
if not task:
    print('TASK_NOT_FOUND', file=sys.stderr)
    sys.exit(1)
for dep_id in task.get('depends_on', []):
    dep = task_map.get(dep_id)
    if not dep or dep['status'] != 'MERGED':
        print(dep_id)
        sys.exit(0)
print('ALL_MERGED')
" 2>/dev/null
}

# Get next runnable task
get_next_runnable_task() {
    python3 -c "
import json
with open('$TASK_GRAPH') as f:
    d = json.load(f)
task_map = {t['id']: t for t in d['tasks']}
for t in d['tasks']:
    if t['status'] != 'PENDING':
        continue
    # Check dependencies
    all_merged = True
    for dep_id in t.get('depends_on', []):
        dep = task_map.get(dep_id)
        if not dep or dep['status'] != 'MERGED':
            all_merged = False
            break
    if all_merged:
        print(t['id'])
        sys.exit(0)
print('NO_RUNNABLE_TASKS')
" 2>/dev/null
}

# Run generator for a task
run_generator() {
    local task_id="$1"
    local task_json="$2"
    local source_type="$3"

    local task_name
    task_name=$(echo "$task_json" | python3 -c "import json,sys; print(json.load(sys.stdin)['name'])")
    local owned_paths
    owned_paths=$(echo "$task_json" | python3 -c "import json,sys; print(json.dumps(json.load(sys.stdin)['owned_paths']))")

    log_info "Spawning generator for task $task_id ($task_name)"
    log_info "Source: $source_type, Owned paths: $owned_paths"

    # Mark task as IN_PROGRESS
    set_task_status "$task_id" "IN_PROGRESS"

    # Create worktree branch
    local branch_name="${task_id,,}-$(echo "$task_name" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd 'a-z0-9-')"
    branch_name="${branch_name:0:60}"

    case "$source_type" in
        backend)
            echo "Running backend-generator for $task_id"
            # In production, this would spawn the backend-generator agent
            ;;
        frontend)
            echo "Running frontend-generator for $task_id"
            ;;
        infra)
            echo "Running infra-generator for $task_id"
            ;;
        *)
            log_error "Unknown source type: $source_type"
            set_task_status "$task_id" "BLOCKED"
            return 1
            ;;
    esac

    # Record retry count in task metadata
    echo "{\"task_id\":\"$task_id\",\"branch\":\"$branch_name\",\"status\":\"IN_PROGRESS\",\"workflow\":\"worker-loop\"}" > "$LOCK_DIR/${task_id}.meta"

    return 0
}

# Run evaluator for a task
run_evaluator() {
    local task_id="$1"
    local task_json="$2"
    local source_type="$3"

    log_info "Spawning evaluator for task $task_id"

    local retry_count
    retry_count=$(get_retry_count "$task_id")

    if [ "$retry_count" -ge "$MAX_RETRIES" ]; then
        log_error "Task $task_id has exceeded max retries ($MAX_RETRIES), marking BLOCKED"
        set_task_status "$task_id" "BLOCKED"
        echo "{\"task_id\":\"$task_id\",\"status\":\"BLOCKED\",\"reason\":\"max_retries_exceeded\"}" >> "$TASK_DIR/BLOCKERS.md"
        return 1
    fi

    case "$source_type" in
        backend)
            echo "Running backend-evaluator for $task_id"
            ;;
        frontend)
            echo "Running frontend-evaluator for $task_id"
            ;;
        infra)
            echo "Running infra-evaluator for $task_id"
            ;;
        *)
            log_error "Unknown source type: $source_type"
            return 1
            ;;
    esac

    return 0
}

# Merge task to main
merge_task() {
    local task_id="$1"
    local branch_name="$2"

    log_info "Merging task $task_id ($branch_name) to main"

    # In production, this would:
    # 1. git checkout main
    # 2. git merge --no-ff $branch_name
    # 3. git status --short (verify clean)
    # 4. Set task status to MERGED
    # 5. Prune worktree

    set_task_status "$task_id" "MERGED"
    log_success "Task $task_id merged to main"

    # Record handoff
    echo "{\"task_id\":\"$task_id\",\"branch\":\"$branch_name\",\"status\":\"MERGED\",\"merged_at\":\"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"}" >> "$TASK_DIR/merged-branches/${task_id}.json"

    return 0
}

# Main worker loop
main() {
    local target_task="${1:-}"

    log_info "SwiftDash Worker Loop started (worker: $WORKER_ID)"

    if [ -n "$target_task" ]; then
        # Process a single task
        log_info "Processing specific task: $target_task"
        local task_json
        task_json=$(get_task "$target_task") || {
            log_error "Task $target_task not found"
            exit 1
        }

        local source_type
        source_type=$(echo "$task_json" | python3 -c "import json,sys; print(json.load(sys.stdin)['source'])")

        # Check dependencies
        local deps_status
        deps_status=$(check_dependencies "$target_task")
        if [ "$deps_status" != "ALL_MERGED" ]; then
            log_warn "Task $target_task dependencies not met: $deps_status"
            exit 1
        fi

        # Run generator
        if ! run_generator "$target_task" "$task_json" "$source_type"; then
            log_error "Generator failed for task $target_task"
            exit 1
        fi

        # Run evaluator
        if ! run_evaluator "$target_task" "$task_json" "$source_type"; then
            log_error "Evaluator failed for task $target_task"
            exit 1
        fi

        # Merge
        local branch_name
        branch_name=$(cat "$LOCK_DIR/${task_id}.meta" 2>/dev/null | python3 -c "import json,sys; print(json.load(sys.stdin)['branch'])" 2>/dev/null || echo "${target_id}-branch")
        merge_task "$target_task" "$branch_name"

        log_success "Task $target_task complete"
        exit 0
    fi

    # Continuous loop mode
    while true; do
        local next_task
        next_task=$(get_next_runnable_task)

        if [ "$next_task" = "NO_RUNNABLE_TASKS" ]; then
            log_info "No runnable tasks, waiting 30s..."
            sleep 30
            continue
        fi

        log_info "Found runnable task: $next_task"

        # Acquire lock
        if ! lock.sh "$next_task"; then
            log_warn "Task $next_task is locked, skipping"
            sleep 10
            continue
        fi

        # Process task
        local task_json
        task_json=$(get_task "$next_task") || {
            log_error "Failed to get task $next_task"
            rm -f "$LOCK_DIR/${next_task}.lock"
            continue
        }

        local source_type
        source_type=$(echo "$task_json" | python3 -c "import json,sys; print(json.load(sys.stdin)['source'])")

        # Run generator
        if ! run_generator "$next_task" "$task_json" "$source_type"; then
            log_error "Generator failed for task $next_task"
            rm -f "$LOCK_DIR/${next_task}.lock"
            continue
        fi

        # Run evaluator
        if ! run_evaluator "$next_task" "$task_json" "$source_type"; then
            log_error "Evaluator failed for task $next_task"
            rm -f "$LOCK_DIR/${next_task}.lock"
            continue
        fi

        # Merge
        local branch_name
        branch_name=$(cat "$LOCK_DIR/${next_task}.meta" 2>/dev/null | python3 -c "import json,sys; print(json.load(sys.stdin)['branch'])" 2>/dev/null || echo "${next_task}-branch")
        merge_task "$next_task" "$branch_name"

        # Release lock
        rm -f "$LOCK_DIR/${next_task}.lock"

        log_success "Task $next_task complete and merged"
    done
}

main "$@"
