# Rekapp - Social Recommendations App

## Project Overview
A closed-group social app for sharing and tracking recommendations of places to visit, restaurants, and specific dishes among friends.

## Tech Stack
- **Framework:** Next.js 14 with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** NextAuth.js

## Commands
```bash
# Development
npm run dev

# Build
npm run build

# Type checking
npx tsc --noEmit

# Linting
npm run lint

# Database
npx prisma generate
npx prisma migrate dev
npx prisma studio
```

## Project Structure
- `/app` - Next.js App Router pages and API routes
- `/components` - React components
- `/lib` - Utilities and helpers
- `/prisma` - Database schema and migrations

## Setup Instructions
1. Copy `.env.example` to `.env` and configure database URL
2. Run `npx prisma migrate dev` to set up database
3. Run `npm run dev` to start development server
