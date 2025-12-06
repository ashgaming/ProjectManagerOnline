# Quick Setup Guide for Project Warp with SQLite

## ✅ What's Changed

The project has been converted from PostgreSQL to SQLite for easier setup and testing!

## 🚀 Setup Steps

### 1. Stop the Running Server

In the terminal where `npm run dev` is running in the `server` directory, press `Ctrl+C` to stop it.

### 2. Run Database Setup

```powershell
cd server
.\setup-db.ps1
```

Or manually run these commands:

```powershell
# Generate Prisma Client
npx prisma generate

# Create database and run migrations
npx prisma migrate dev --name init_sqlite

# Seed the database with test data
npm run seed
```

### 3. Start the Server Again

```powershell
npm run dev
```

### 4. Test the Application

1. Open your browser to `http://localhost:5173`
2. You'll see the login page
3. Use these test credentials:
   - **Super Admin**: `admin@mpwd.gov.in` / `password123`
   - **Agency Admin**: `mumbai@mpwd.gov.in` / `password123`
   - **Agency User**: `user@mpwd.gov.in` / `password123`

## 📁 Database Location

The SQLite database file will be created at:
```
server/prisma/dev.db
```

## 🔄 Reset Database

If you need to reset the database:

```powershell
cd server

# Delete the database file
Remove-Item prisma\dev.db

# Run migrations again
npx prisma migrate dev

# Seed again
npm run seed
```

## 📝 What Was Changed

1. **Prisma Schema**: Converted from PostgreSQL to SQLite
   - Removed `enum` types (SQLite doesn't support them)
   - Changed `Decimal` types to `String` for amounts
   - Updated datasource to use `file:./dev.db`

2. **No PostgreSQL Required**: You can now run the app without installing PostgreSQL!

## ⚠️ Important Notes

- **Stop the server** before running migrations
- The frontend server can keep running
- SQLite stores everything in a single file (`dev.db`)
- Perfect for development and testing
- For production, consider using PostgreSQL

## 🎉 Next Steps

Once the database is set up:
1. Login to the application
2. Explore the dashboard
3. View agencies, projects, FDs, and bills
4. Test the RBAC features with different user roles
