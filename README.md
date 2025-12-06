# Project Warp - Setup Guide

## Prerequisites

- **Node.js** (v18 or higher)
- **PostgreSQL** (v14 or higher)
- **npm** or **yarn**

## Database Setup

### 1. Install PostgreSQL

If PostgreSQL is not installed:
- **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- **Mac**: `brew install postgresql`
- **Linux**: `sudo apt-get install postgresql`

### 2. Create Database

```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE project_warp;

-- Exit
\q
```

### 3. Configure Environment

Update `server/.env` with your database credentials:

```env
PORT=3000
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/project_warp?schema=public"
JWT_SECRET="supersecretkey"
```

## Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies (already done)
npm install

# Run Prisma migrations
npx prisma migrate dev

# Seed the database with test data
npm run seed

# Start the server
npm run dev
```

The backend will run on `http://localhost:3000`

## Frontend Setup

```bash
# Navigate to client directory
cd client

# Install dependencies (already done)
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:5173`

## Test Credentials

After seeding the database, you can login with:

- **Super Admin**: `admin@mpwd.gov.in` / `password123`
- **Agency Admin**: `mumbai@mpwd.gov.in` / `password123`
- **Agency User**: `user@mpwd.gov.in` / `password123`

## Project Structure

```
project-warp/
├── server/              # Backend (Node.js + Express + Prisma)
│   ├── prisma/         # Database schema and migrations
│   ├── src/
│   │   ├── controllers/ # Request handlers
│   │   ├── routes/     # API routes
│   │   ├── middleware/ # Auth & validation
│   │   └── utils/      # Helper functions
│   └── package.json
│
├── client/             # Frontend (React + Vite)
│   ├── src/
│   │   ├── api/        # API client
│   │   ├── components/ # Reusable components
│   │   ├── context/    # State management
│   │   ├── pages/      # Route pages
│   │   └── layouts/    # Layout components
│   └── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Agencies
- `GET /api/agencies` - List agencies
- `GET /api/agencies/tree` - Get agency hierarchy
- `POST /api/agencies` - Create agency
- `PUT /api/agencies/:id` - Update agency

### Schemes
- `GET /api/schemes` - List schemes
- `POST /api/schemes` - Create scheme
- `PUT /api/schemes/:id` - Update scheme

### Projects
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `PUT /api/projects/:id` - Update project

### FDs
- `GET /api/fds` - List FDs
- `POST /api/fds` - Create FD
- `PUT /api/fds/:id` - Update FD

### Bills
- `GET /api/bills` - List bills
- `POST /api/bills` - Create bill
- `PUT /api/bills/:id` - Update bill

## Next Steps

1. **Set up PostgreSQL** and create the database
2. **Run migrations** to create tables
3. **Seed the database** with test data
4. **Start both servers** (backend and frontend)
5. **Login** using test credentials
6. **Explore** the application!

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Verify credentials in `server/.env`
- Check if database `project_warp` exists

### Port Already in Use
- Backend (3000): Change `PORT` in `server/.env`
- Frontend (5173): Vite will automatically use next available port

### Prisma Client Error
- Run `npx prisma generate` in server directory
- Restart the backend server
