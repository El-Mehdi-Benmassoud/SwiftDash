#!/bin/bash
#
# launch-swarm.sh - Launch SwiftDash parallel harness
# Spawns up to 4 worker containers for parallel task execution
#
# Usage: launch-swarm.sh [num_workers]
#

set -euo pipefail

NUM_WORKERS="${1:-4}"
WORKER_DIR="/data/deliveryApp/harness"
DOCKERFILE="$WORKER_DIR/Dockerfile.claude-worker"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info()  { echo -e "${BLUE}[INFO]${NC}  $*"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $*"; }
log_warn()  { echo -e "${YELLOW}[WARN]${NC}  $*"; }

echo "========================================="
echo "SwiftDash Parallel Harness Launcher"
echo "========================================="
echo "Workers: $NUM_WORKERS"
echo "Dockerfile: $DOCKERFILE"
echo ""

# Check Docker is available
if ! command -v docker &> /dev/null; then
    log_error "Docker not found. Please install Docker to launch workers."
    exit 1
fi

# Check Dockerfile exists
if [ ! -f "$DOCKERFILE" ]; then
    log_error "Dockerfile not found: $DOCKERFILE"
    exit 1
fi

# Build worker image
log_info "Building worker image..."
docker build -t swiftdash-worker -f "$DOCKERFILE" /data/deliveryApp/harness/.. 2>&1 | tail -5

# Launch workers
for i in $(seq 1 "$NUM_WORKERS"); do
    WORKER_NAME="swiftdash-worker-$i"
    log_info "Launching $WORKER_NAME..."
    docker run -d \
        --name "$WORKER_NAME" \
        --env WORKER_ID="$WORKER_NAME" \
        --env REA_BUILD_COMPUTER_REA_ARCHIVE=/data/deliveryApp \
        --mount type=bind,source=/data/deliveryApp,target=/data/deliveryApp,readonly \
        --mount type=bind,source=/home/claude/.claude,target=/home/claude/.claude,readonly \
        swiftdash-worker \
        bash /data/deliveryApp/harness/worker-loop.sh 2>&1 &
    log_success "$WORKER_NAME launched (PID $!)"
done

echo ""
log_success "All $NUM_WORKERS workers launched"
log_info "Monitor with: docker ps"
log_info "Stop with: docker stop \$(docker ps -q --filter ancestor=swiftdash-worker)"
