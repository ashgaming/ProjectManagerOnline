# Database Setup Script for SQLite

Write-Host "🔧 Setting up SQLite database for Project Warp..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop the server if running
Write-Host "Step 1: Please stop the running server (Ctrl+C in the server terminal)" -ForegroundColor Yellow
Write-Host "Press any key when the server is stopped..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Step 2: Generate Prisma Client
Write-Host ""
Write-Host "Step 2: Generating Prisma Client..." -ForegroundColor Green
npx prisma generate

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to generate Prisma client" -ForegroundColor Red
    exit 1
}

# Step 3: Create migration
Write-Host ""
Write-Host "Step 3: Creating database migration..." -ForegroundColor Green
npx prisma migrate dev --name init_sqlite

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to create migration" -ForegroundColor Red
    exit 1
}

# Step 4: Seed database
Write-Host ""
Write-Host "Step 4: Seeding database with test data..." -ForegroundColor Green
npm run seed

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to seed database" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Database setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Test credentials:" -ForegroundColor Cyan
Write-Host "  Super Admin: admin@mpwd.gov.in / password123"
Write-Host "  Agency Admin: mumbai@mpwd.gov.in / password123"
Write-Host "  Agency User: user@mpwd.gov.in / password123"
Write-Host ""
Write-Host "Now you can start the server with: npm run dev" -ForegroundColor Yellow
