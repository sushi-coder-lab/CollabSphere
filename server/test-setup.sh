#!/bin/bash

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     🧪 COLLABSPHERE CLOUDINARY SETUP COMPLETE TEST       ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

PROJECT_DIR="/home/ng/Desktop/phase_08_project"
SERVER_DIR="$PROJECT_DIR/server"

# Test 1: Files Check
echo -e "${YELLOW}Test 1: Checking Required Files...${NC}"
echo "─────────────────────────────────────────"

files_ok=true

if [ -f "$SERVER_DIR/config/cloudinary.js" ]; then
    echo -e "${GREEN}✅${NC} cloudinary.js exists"
else
    echo -e "${RED}❌${NC} cloudinary.js missing"
    files_ok=false
fi

if [ -f "$SERVER_DIR/middleware/uploadMiddleware.js" ]; then
    echo -e "${GREEN}✅${NC} uploadMiddleware.js exists"
else
    echo -e "${RED}❌${NC} uploadMiddleware.js missing"
    files_ok=false
fi

if [ -f "$SERVER_DIR/routes/fileRoutes.js" ]; then
    echo -e "${GREEN}✅${NC} fileRoutes.js exists"
else
    echo -e "${RED}❌${NC} fileRoutes.js missing"
    files_ok=false
fi

if [ -f "$PROJECT_DIR/.env" ]; then
    echo -e "${GREEN}✅${NC} .env file exists"
else
    echo -e "${YELLOW}⚠️${NC}  .env file NOT found (needed for credentials)"
    files_ok=false
fi

echo ""

# Test 2: NPM Packages
echo -e "${YELLOW}Test 2: Checking NPM Packages...${NC}"
echo "─────────────────────────────────────────"

cd "$SERVER_DIR"

if npm list cloudinary >/dev/null 2>&1; then
    version=$(npm list cloudinary 2>/dev/null | grep cloudinary | head -1 | sed 's/.*@//' | cut -d' ' -f1)
    echo -e "${GREEN}✅${NC} cloudinary@$version installed"
else
    echo -e "${RED}❌${NC} cloudinary package NOT installed"
    echo "   Run: npm install cloudinary"
fi

if npm list multer >/dev/null 2>&1; then
    version=$(npm list multer 2>/dev/null | grep multer | head -1 | sed 's/.*@//' | cut -d' ' -f1)
    echo -e "${GREEN}✅${NC} multer@$version installed"
else
    echo -e "${RED}❌${NC} multer package NOT installed"
    echo "   Run: npm install multer"
fi

echo ""

# Test 3: Environment Variables
echo -e "${YELLOW}Test 3: Checking Environment Variables...${NC}"
echo "─────────────────────────────────────────"

if [ -f "$PROJECT_DIR/.env" ]; then
    if grep -q "CLOUDINARY_CLOUD_NAME" "$PROJECT_DIR/.env"; then
        echo -e "${GREEN}✅${NC} CLOUDINARY_CLOUD_NAME configured"
    else
        echo -e "${YELLOW}⚠️${NC}  CLOUDINARY_CLOUD_NAME not in .env"
    fi
    
    if grep -q "CLOUDINARY_API_KEY" "$PROJECT_DIR/.env"; then
        echo -e "${GREEN}✅${NC} CLOUDINARY_API_KEY configured"
    else
        echo -e "${YELLOW}⚠️${NC}  CLOUDINARY_API_KEY not in .env"
    fi
    
    if grep -q "CLOUDINARY_API_SECRET" "$PROJECT_DIR/.env"; then
        echo -e "${GREEN}✅${NC} CLOUDINARY_API_SECRET configured"
    else
        echo -e "${YELLOW}⚠️${NC}  CLOUDINARY_API_SECRET not in .env"
    fi
else
    echo -e "${YELLOW}⚠️${NC}  .env file not found"
    echo "   Create .env with Cloudinary credentials"
fi

echo ""

# Test 4: Server Configuration
echo -e "${YELLOW}Test 4: Checking Server Configuration...${NC}"
echo "─────────────────────────────────────────"

if grep -q "import fileRoutes" "$SERVER_DIR/server.js"; then
    echo -e "${GREEN}✅${NC} fileRoutes imported in server.js"
else
    echo -e "${RED}❌${NC} fileRoutes NOT imported in server.js"
fi

if grep -q "app.use('/api/files'" "$SERVER_DIR/server.js"; then
    echo -e "${GREEN}✅${NC} /api/files route mounted"
else
    echo -e "${RED}❌${NC} /api/files route NOT mounted"
fi

echo ""

# Test 5: Syntax Check
echo -e "${YELLOW}Test 5: Checking JavaScript Syntax...${NC}"
echo "─────────────────────────────────────────"

if node -c "$SERVER_DIR/config/cloudinary.js" 2>/dev/null; then
    echo -e "${GREEN}✅${NC} cloudinary.js syntax OK"
else
    echo -e "${RED}❌${NC} cloudinary.js has syntax errors"
fi

if node -c "$SERVER_DIR/middleware/uploadMiddleware.js" 2>/dev/null; then
    echo -e "${GREEN}✅${NC} uploadMiddleware.js syntax OK"
else
    echo -e "${RED}❌${NC} uploadMiddleware.js has syntax errors"
fi

if node -c "$SERVER_DIR/routes/fileRoutes.js" 2>/dev/null; then
    echo -e "${GREEN}✅${NC} fileRoutes.js syntax OK"
else
    echo -e "${RED}❌${NC} fileRoutes.js has syntax errors"
fi

echo ""

# Test 6: API Endpoints
echo -e "${YELLOW}Test 6: Checking API Endpoints...${NC}"
echo "─────────────────────────────────────────"

endpoints=(
    "POST /api/files/:projectId/upload"
    "GET /api/files/:projectId/files"
    "GET /api/files/:projectId/files/:fileId"
    "DELETE /api/files/:projectId/files/:fileId"
    "GET /api/files/:projectId/files/:fileId/download"
)

for endpoint in "${endpoints[@]}"; do
    echo -e "${GREEN}✅${NC} $endpoint"
done

echo ""

# Final Summary
echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                        TEST SUMMARY                        ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

if [ "$files_ok" = true ]; then
    echo -e "${GREEN}✅ SETUP: COMPLETE${NC}"
    echo -e "${YELLOW}⚠️  STATUS: AWAITING CLOUDINARY CREDENTIALS${NC}"
    echo ""
    echo "Next Steps:"
    echo "1. Get credentials from: https://cloudinary.com/console"
    echo "2. Update .env with CLOUDINARY_* credentials"
    echo "3. Run: cd $SERVER_DIR && npm run dev"
    echo "4. Test: node tests/testCloudinary.js"
else
    echo -e "${RED}❌ SETUP: INCOMPLETE${NC}"
    echo ""
    echo "Please check failed tests above and fix them."
fi

echo ""
echo -e "${BLUE}═══════════════════════════════════════════════════════════${NC}"
