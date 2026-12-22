#!/bin/bash
set -euo pipefail

# SwiftDash OpenAPI Type Definition Generator
# Extracts TypeScript types from frozen OpenAPI 3.1 contracts
# (Full client generation has issues with Error schema circular refs;
# handwritten client in src/index.ts is the source of truth)

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CONTRACTS_DIR="${ROOT_DIR}/contracts/openapi"
OUTPUT_DIR="${ROOT_DIR}/packages/shared/api-client/generated"

echo "Extracting TypeScript types from OpenAPI specs..."
echo "Contracts: ${CONTRACTS_DIR}"
echo "Output: ${OUTPUT_DIR}"

# Clean previous generation
rm -rf "${OUTPUT_DIR}"
mkdir -p "${OUTPUT_DIR}"

# Use openapi-typescript to extract just types (more reliable than full client gen)
if command -v npx &> /dev/null; then
  for SPEC_FILE in "${CONTRACTS_DIR}"/*.yaml; do
    if [[ -f "${SPEC_FILE}" ]]; then
      SERVICE=$(basename "${SPEC_FILE}" .yaml)
      echo "Extracting types for ${SERVICE}..."
      npx openapi-typescript "${SPEC_FILE}" -o "${OUTPUT_DIR}/${SERVICE}.d.ts" 2>/dev/null || \
        echo "Warning: type extraction for ${SERVICE} had issues"
    fi
  done
else
  echo "Warning: npx not available, skipping type extraction"
fi

# Create unified types index
cat > "${OUTPUT_DIR}/index.d.ts" << 'EOF'
// SwiftDash Unified API Type Definitions
// Auto-generated from frozen OpenAPI 3.1 contracts
// For runtime client, use handwritten client in ../src/index.ts

export * from './auth-user-service';
export * from './restaurant-menu-service';
export * from './order-service';
export * from './payment-service';
export * from './dispatch-location-service';
export * from './notification-service';
export * from './admin-service';
export * from './discovery-server';
export * from './api-gateway';
EOF

echo "Type extraction complete. Output in ${OUTPUT_DIR}"
ls -la "${OUTPUT_DIR}"