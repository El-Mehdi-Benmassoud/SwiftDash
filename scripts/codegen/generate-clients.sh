#!/bin/bash
set -euo pipefail

# SwiftDash OpenAPI TypeScript Client Generator
# Generates typed clients from frozen OpenAPI 3.1 contracts

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
CONTRACTS_DIR="${ROOT_DIR}/contracts/openapi"
OUTPUT_DIR="${ROOT_DIR}/packages/shared/api-client/generated"
TEMPLATE_DIR="${ROOT_DIR}/scripts/codegen/templates"

echo "Generating TypeScript clients from OpenAPI specs..."
echo "Contracts: ${CONTRACTS_DIR}"
echo "Output: ${OUTPUT_DIR}"

# Clean previous generation
rm -rf "${OUTPUT_DIR}"
mkdir -p "${OUTPUT_DIR}"

# Generate for each service
SERVICES=(
  "auth-user-service"
  "restaurant-menu-service"
  "order-service"
  "payment-service"
  "dispatch-location-service"
  "notification-service"
  "admin-service"
  "discovery-server"
  "api-gateway"
)

for SERVICE in "${SERVICES[@]}"; do
  SPEC_FILE="${CONTRACTS_DIR}/${SERVICE}.yaml"
  if [[ -f "${SPEC_FILE}" ]]; then
    echo "Generating client for ${SERVICE}..."
    npx @openapitools/openapi-generator-cli generate \
      -i "${SPEC_FILE}" \
      -g typescript-axios \
      -o "${OUTPUT_DIR}/${SERVICE}" \
      --additional-properties=supportsES6=true,withInterfaces=true,enumPropertyNaming=original \
      --type-mappings=UUID=string \
      --import-mappings=UUID=string \
      2>/dev/null || echo "Warning: generation for ${SERVICE} had issues"
  else
    echo "Warning: ${SPEC_FILE} not found, skipping"
  fi
done

# Create unified index
cat > "${OUTPUT_DIR}/index.ts" << 'EOF'
// SwiftDash Unified API Client Exports
// Auto-generated from frozen OpenAPI contracts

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

echo "Generation complete. Output in ${OUTPUT_DIR}"
ls -la "${OUTPUT_DIR}"