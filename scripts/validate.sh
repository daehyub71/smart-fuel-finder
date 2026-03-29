#!/bin/bash
# AI 에이전트 검증 파이프라인
# 매 작업 후 실행하여 전체 코드 품질 확인

set -e

cd "$(dirname "$0")/.."

echo "============================================"
echo " Smart Fuel Finder — Validation Harness"
echo "============================================"
echo ""

echo "=== 1. 타입 체크 ==="
node node_modules/typescript/lib/tsc.js --noEmit
echo "✅ 타입 체크 통과"
echo ""

echo "=== 2. 린트 ==="
npx eslint src/ --quiet
echo "✅ 린트 통과"
echo ""

echo "=== 3. 계약 테스트 ==="
npx jest tests/contracts/ --verbose --passWithNoTests
echo "✅ 계약 테스트 통과"
echo ""

echo "=== 4. 단위 테스트 ==="
npx jest tests/core/ --verbose --passWithNoTests
echo "✅ 단위 테스트 통과"
echo ""

echo "=== 5. 프로바이더 테스트 ==="
npx jest tests/providers/ --verbose --passWithNoTests
echo "✅ 프로바이더 테스트 통과"
echo ""

echo "=== 6. 스토어 테스트 ==="
npx jest tests/stores/ --verbose --passWithNoTests
echo "✅ 스토어 테스트 통과"
echo ""

echo "=== 7. 컴포넌트 테스트 ==="
npx jest tests/components/ --verbose --passWithNoTests
echo "✅ 컴포넌트 테스트 통과"
echo ""

echo "=== 8. 통합 테스트 ==="
npx jest tests/integration/ --verbose --passWithNoTests
echo "✅ 통합 테스트 통과"
echo ""

echo "============================================"
echo " ✅ 모든 검증 통과"
echo "============================================"
