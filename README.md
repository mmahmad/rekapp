# Rekapp - Social Recommendations App

A closed-group social app for sharing and tracking recommendations of places to visit, restaurants, and specific dishes among friends.

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database

### Setup

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your database URL and NextAuth secret.

3. Initialize the database:
```bash
npx prisma generate
npx prisma migrate dev
```

4. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Features (MVP)

- User authentication (email/password)
- Create groups with invite codes
- Post recommendations (places, restaurants, dishes)
- View group feed of recommendations
- Comment on recommendations
- Search and filter by recommender

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma ORM
- NextAuth.js
