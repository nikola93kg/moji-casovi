# Moji Casovi

Aplikacija za praćenje plaćanja časova - admin panel za nastavnike.

## Tech Stack

- **Next.js 16** (App Router) with TypeScript
- **Supabase** (PostgreSQL database + Auth)
- **Prisma** (ORM)
- **Material UI (MUI)** (UI components)
- **Zod** (Validation)

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- npm or yarn
- Supabase account (free tier works)
- Google Cloud Console project (for OAuth)

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:

- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key (for admin operations)
- `DATABASE_URL` - PostgreSQL connection string (from Supabase)
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `GOOGLE_REDIRECT_URI` - OAuth callback URL (e.g., `http://localhost:3000/api/google/callback`)
- `NEXT_PUBLIC_APP_URL` - Your app URL (e.g., `http://localhost:3000`)

### 4. Setup Supabase

1. Create a new Supabase project at https://supabase.com
2. Go to Settings > API to get your URL and keys
3. Go to Settings > Database to get your connection string
4. Enable Google OAuth provider in Authentication > Providers

### 5. Setup Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google Calendar API
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback` (for Supabase Auth)
   - `http://localhost:3000/api/google/callback` (for Calendar OAuth)
6. Copy Client ID and Client Secret to `.env`

### 6. Database Setup

Generate Prisma client and run migrations:

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database (or use migrations)
npm run db:push

# Or use migrations (recommended for production)
npm run db:migrate
```

### 7. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 8. First Login

1. Click "Prijavi se sa Google" on the login page
2. Complete Google OAuth flow
3. You'll be redirected to the dashboard
4. A teacher profile will be automatically created on first login

## Project Structure

```
app/
├── (auth)/          # Auth routes (login)
├── (dashboard)/     # Protected dashboard routes
├── api/             # API routes (OAuth callbacks)
└── layout.tsx       # Root layout

components/
├── layout/          # Layout components (Sidebar, Topbar)
├── dashboard/       # Dashboard components
├── students/        # Student management components
├── lessons/         # Lesson management components
└── settings/        # Settings components

lib/
├── supabase/        # Supabase client setup
├── prisma/          # Prisma client
├── actions/         # Server actions
├── utils/           # Utility functions
└── types/           # TypeScript types

prisma/
└── schema.prisma    # Database schema
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema changes to database
- `npm run db:migrate` - Create and run migrations
- `npm run db:studio` - Open Prisma Studio

### Database Migrations

When you change the Prisma schema:

```bash
# Create a new migration
npm run db:migrate

# Apply migrations
npm run db:migrate
```

## Documentation

All documentation is in the [`docs/`](./docs/) folder:

- [Architecture & Implementation Plan](./docs/ARCHITECTURE.md) - Complete system design
- [Phase 1 Complete](./docs/PHASE1_COMPLETE.md) - Phase 1 summary
- [Testing Guide](./docs/TESTING_GUIDE.md) - How to test the application
- [Supabase Setup](./docs/SUPABASE_SETUP_COMPLETE.md) - Database setup guide
- [Google OAuth Setup](./docs/GOOGLE_OAUTH_SETUP.md) - OAuth configuration

## License

ISC

