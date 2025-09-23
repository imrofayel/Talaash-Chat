# Database Setup Instructions

## Prerequisites
- NeonDB account and database created
- Clerk authentication already configured

## Setup Steps

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Environment Variables
Update `.env.local` with your NeonDB connection strings:
```env
DATABASE_URL="your_neondb_connection_string_with_pooling"
DIRECT_URL="your_neondb_direct_connection_string"
```

### 3. Generate Prisma Client
```bash
pnpm db:generate
```

### 4. Push Schema to Database
```bash
pnpm db:push
```

### 5. (Optional) Create Migration
For production deployments:
```bash
pnpm db:migrate
```

### 6. (Optional) Open Database Studio
```bash
pnpm db:studio
```

## NeonDB Configuration Notes
- Use the pooled connection string for `DATABASE_URL`
- Use the direct connection string for `DIRECT_URL`
- Ensure SSL is enabled (`sslmode=require`)
- Connection pooling is handled by NeonDB's pgbouncer

## Verification
After setup, the User model will be available for storing Clerk user data with fields:
- `clerkUserId` (unique identifier from Clerk)
- `email` (user's email address)
- `name` (user's display name)
- `avatar` (user's profile picture URL)
- `createdAt` and `updatedAt` (timestamps)
