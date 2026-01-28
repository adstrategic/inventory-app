#!/bin/bash

# Pre-Deployment Validation Script
# Run this before deploying to catch common issues

set -e

echo "======================================"
echo "   Pre-Deployment Validation Check"
echo "======================================"
echo ""

ERRORS=0
WARNINGS=0

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Helper functions
error() {
    echo -e "${RED}✗ ERROR: $1${NC}"
    ERRORS=$((ERRORS + 1))
}

success() {
    echo -e "${GREEN}✓ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠ WARNING: $1${NC}"
    WARNINGS=$((WARNINGS + 1))
}

info() {
    echo -e "ℹ $1"
}

# 1. Check current branch
echo "1. Checking Git branch..."
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "feat/movkar" ]; then
    warning "Current branch is '$CURRENT_BRANCH', not 'feat/movkar'"
else
    success "On feat/movkar branch"
fi
echo ""

# 2. Check for uncommitted changes
echo "2. Checking for uncommitted changes..."
if ! git diff-index --quiet HEAD --; then
    warning "You have uncommitted changes. Consider committing before deployment."
    git status --short
else
    success "No uncommitted changes"
fi
echo ""

# 3. Check if main branch is up to date
echo "3. Checking main branch status..."
git fetch origin main --quiet 2>/dev/null || true
MAIN_STATUS=$(git rev-list --left-right --count origin/main...main 2>/dev/null || echo "0 0")
BEHIND=$(echo $MAIN_STATUS | cut -d' ' -f1)
AHEAD=$(echo $MAIN_STATUS | cut -d' ' -f2)

if [ "$BEHIND" != "0" ]; then
    warning "Main branch is $BEHIND commits behind origin/main"
else
    success "Main branch is up to date with origin"
fi
echo ""

# 4. Check inventory package.json scripts
echo "4. Checking backend package.json scripts..."
cd inventory

if ! jq -e '.scripts.build' package.json > /dev/null 2>&1; then
    error "Missing 'build' script in inventory/package.json"
else
    success "Build script present"
fi

if ! jq -e '.scripts["migrate:deploy"]' package.json > /dev/null 2>&1; then
    error "Missing 'migrate:deploy' script in inventory/package.json"
else
    success "Migrate deploy script present"
fi

if ! jq -e '.scripts.start' package.json > /dev/null 2>&1; then
    error "Missing 'start' script in inventory/package.json"
else
    success "Start script present"
fi
echo ""

# 5. Test backend build
echo "5. Testing backend build..."
if yarn build > /dev/null 2>&1; then
    success "Backend builds successfully"
else
    error "Backend build failed. Run 'cd inventory && yarn build' to see errors"
fi
echo ""

# 6. Check for .env files (should exist but not be committed)
echo "6. Checking environment files..."
if [ -f ".env" ]; then
    success ".env file exists"
    
    # Check if .env is in .gitignore
    if git check-ignore .env > /dev/null 2>&1; then
        success ".env is in .gitignore"
    else
        error ".env is NOT in .gitignore - this is a security risk!"
    fi
else
    warning ".env file not found (okay if using Railway variables)"
fi
echo ""

# 7. Check Prisma schema
echo "7. Checking Prisma schema..."
if [ -f "prisma/schema.prisma" ]; then
    success "Prisma schema exists"
    
    # Check for datasource
    if grep -q "datasource db" prisma/schema.prisma; then
        success "Datasource configured"
    else
        error "Datasource not found in schema.prisma"
    fi
    
    # Check for generator
    if grep -q "generator client" prisma/schema.prisma; then
        success "Prisma Client generator configured"
    else
        error "Prisma Client generator not found"
    fi
else
    error "Prisma schema not found at inventory/prisma/schema.prisma"
fi
echo ""

# 8. Check migrations
echo "8. Checking database migrations..."
MIGRATION_COUNT=$(find prisma/migrations -name "*.sql" 2>/dev/null | wc -l)
if [ "$MIGRATION_COUNT" -gt 0 ]; then
    success "Found $MIGRATION_COUNT migration files"
else
    warning "No migration files found"
fi
echo ""

# 9. Check frontend
cd ../invoice-ui-prototype
echo "9. Checking frontend package.json..."

if ! jq -e '.scripts.build' package.json > /dev/null 2>&1; then
    error "Missing 'build' script in invoice-ui-prototype/package.json"
else
    success "Build script present"
fi

if ! jq -e '.scripts.start' package.json > /dev/null 2>&1; then
    error "Missing 'start' script in invoice-ui-prototype/package.json"
else
    success "Start script present"
fi
echo ""

# 10. Test frontend build
echo "10. Testing frontend build..."
if yarn build > /dev/null 2>&1; then
    success "Frontend builds successfully"
else
    error "Frontend build failed. Run 'cd invoice-ui-prototype && yarn build' to see errors"
fi
echo ""

# 11. Check for sensitive data in git
cd ..
echo "11. Checking for sensitive data in git..."

# Check for common sensitive patterns
SENSITIVE_FILES=$(git ls-files | grep -E '\.(env|pem|key|cert)$' || true)
if [ -n "$SENSITIVE_FILES" ]; then
    error "Sensitive files found in git:"
    echo "$SENSITIVE_FILES"
else
    success "No obvious sensitive files in git"
fi

# Check for API keys in code
if git grep -i -E '(api[_-]?key|secret|password|token).*=.*["\047][a-zA-Z0-9]{20,}["\047]' -- '*.ts' '*.tsx' '*.js' '*.jsx' > /dev/null 2>&1; then
    warning "Possible hardcoded secrets found in code. Review manually:"
    git grep -i -E '(api[_-]?key|secret|password|token).*=.*["\047][a-zA-Z0-9]{20,}["\047]' -- '*.ts' '*.tsx' '*.js' '*.jsx' | head -5
else
    success "No obvious hardcoded secrets found"
fi
echo ""

# 12. Check Keycloak configuration
echo "12. Checking Keycloak configuration..."
if [ -f "keycloak/realm-export.json" ]; then
    success "Realm export file exists"
    
    # Check for passwords in realm export
    if grep -i "password.*:" keycloak/realm-export.json | grep -v "passwordPolicy\|requiredActions" > /dev/null 2>&1; then
        warning "Possible passwords found in realm-export.json"
    fi
else
    warning "Realm export file not found"
fi
echo ""

# 13. Check AWS requirements
echo "13. Checking AWS S3 documentation..."
if [ -f "inventory/AWS_SETUP.md" ]; then
    success "AWS setup documentation exists"
else
    warning "AWS_SETUP.md not found"
fi
echo ""

# 14. Check for TODOs or FIXMEs
echo "14. Checking for TODOs/FIXMEs in code..."
TODO_COUNT=$(git grep -i -E '(TODO|FIXME|XXX|HACK)' -- '*.ts' '*.tsx' '*.js' '*.jsx' 2>/dev/null | wc -l || echo "0")
if [ "$TODO_COUNT" -gt 0 ]; then
    warning "Found $TODO_COUNT TODO/FIXME comments"
else
    success "No TODO/FIXME comments found"
fi
echo ""

# 15. Summary
echo "======================================"
echo "           Validation Summary"
echo "======================================"
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed! Ready to deploy.${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Backup Keycloak realm: Admin Console → Export"
    echo "2. Backup Railway PostgreSQL database"
    echo "3. Set all environment variables in Railway"
    echo "4. Review DEPLOYMENT_GUIDE.md"
    echo "5. Use DEPLOYMENT_CHECKLIST.md during deployment"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠ $WARNINGS warning(s) found.${NC}"
    echo "Review warnings above. Consider fixing before deployment."
    echo ""
    echo "If warnings are acceptable, you can proceed with deployment."
    exit 0
else
    echo -e "${RED}✗ $ERRORS error(s) and $WARNINGS warning(s) found.${NC}"
    echo ""
    echo "Please fix errors before deployment:"
    echo "- Review error messages above"
    echo "- Fix issues in your code"
    echo "- Run this script again"
    echo ""
    exit 1
fi
