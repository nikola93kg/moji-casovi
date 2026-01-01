# Testing Phase 1 - Setup Guide

## Prerequisites Checklist

Before testing, ensure you have:

- [ ] Node.js 18+ installed
- [ ] npm installed
- [ ] Supabase account (free tier works)
- [ ] Google Cloud Console account

## Step-by-Step Testing Guide

### Step 1: Verify Dependencies

```bash
npm install
```

This should install all dependencies without errors.

### Step 2: Set Up Supabase

1. Go to https://supabase.com and sign in
2. Click "New Project"
3. Fill in:
   - Project name: `moji-casovi` (or any name)
   - Database password: (save this!)
   - Region: Choose closest to you
4. Wait for project to be created (2-3 minutes)

5. Get your Supabase credentials:
   - Go to **Settings** → **API**
   - Copy:
     - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
     - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret!)

6. Get database connection string:
   - Go to **Settings** → **Database**
   - Under "Connection string", select "URI"
   - Copy the connection string → `DATABASE_URL`
   - Replace `[YOUR-PASSWORD]` with your database password

7. Enable Google OAuth:
   - Go to **Authentication** → **Providers**
   - Find "Google" and click to enable
   - You'll need Google OAuth credentials (see Step 3)

### Step 3: Set Up Google OAuth

1. Go to https://console.cloud.google.com/
2. Create a new project (or select existing)
3. Enable APIs:
   - Go to **APIs & Services** → **Library**
   - Search for "Google Calendar API" and enable it
   - Search for "Google+ API" (for basic profile) - may already be enabled

4. Create OAuth 2.0 credentials:
   - Go to **APIs & Services** → **Credentials**
   - Click "Create Credentials" → "OAuth client ID"
   - Application type: **Web application**
   - Name: `Moji Casovi`
   - Authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback` (for Supabase Auth)
     - `https://YOUR_SUPABASE_PROJECT.supabase.co/auth/v1/callback` (replace with your Supabase project URL)
   - Click "Create"
   - Copy:
     - `Client ID` → `GOOGLE_CLIENT_ID`
     - `Client secret` → `GOOGLE_CLIENT_SECRET`

5. Configure Supabase Google provider:
   - Go back to Supabase → **Authentication** → **Providers** → **Google**
   - Paste your Google Client ID and Client Secret
   - Save

### Step 4: Create .env File

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and fill in all values:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Database (from Supabase Settings → Database → Connection string)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres

# Google OAuth
GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxx
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/callback

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 5: Initialize Database

Run Prisma to create tables in your Supabase database:

```bash
npm run db:push
```

This will:
- Connect to your Supabase database
- Create all tables (teachers, students, lessons, payments)
- Set up indexes and relationships

**Expected output:** Should show "Your database is now in sync with your Prisma schema"

### Step 6: Start Development Server

```bash
npm run dev
```

You should see:
```
▲ Next.js 16.x.x
- Local:        http://localhost:3000
- Ready in Xs
```

### Step 7: Test the Application

1. **Open browser:** http://localhost:3000

2. **Expected behavior:**
   - Should redirect to `/login` (if not authenticated)
   - Should see login page with "Moji Casovi" heading
   - Should see "Prijavi se sa Google" button

3. **Test Login:**
   - Click "Prijavi se sa Google"
   - Should redirect to Google OAuth consent screen
   - Select your Google account
   - Grant permissions
   - Should redirect back to `/dashboard`

4. **Test Dashboard:**
   - Should see sidebar with navigation:
     - Dashboard
     - Učenici
     - Časovi
     - Podešavanja
   - Should see topbar with user menu
   - Should see "Dashboard" page content

5. **Test Navigation:**
   - Click each menu item
   - Should navigate to respective pages
   - Active menu item should be highlighted

6. **Test Logout:**
   - Click user avatar in topbar
   - Click "Odjavi se"
   - Should redirect to `/login`

7. **Test Protected Routes:**
   - While logged out, try accessing `/dashboard` directly
   - Should redirect to `/login`

## Troubleshooting

### Error: "Invalid API key" or Supabase connection errors
- Double-check your `.env` file values
- Make sure there are no extra spaces or quotes
- Verify Supabase project is active

### Error: "Database connection failed"
- Check `DATABASE_URL` format
- Verify password is correct (no special characters need encoding)
- Check Supabase project is fully initialized

### Error: "Prisma schema validation failed"
- Run `npm run db:generate` first
- Check `prisma/schema.prisma` syntax

### Error: "OAuth redirect URI mismatch"
- Verify redirect URIs in Google Cloud Console match exactly
- Check Supabase Google provider settings
- Make sure `NEXT_PUBLIC_APP_URL` matches your local URL

### Error: "Module not found"
- Run `npm install` again
- Delete `node_modules` and `.next` folders, then `npm install`

### Login works but dashboard shows error
- Check browser console for errors
- Verify database tables were created (`npm run db:push`)
- Check Supabase logs in dashboard

## Verification Checklist

After testing, verify:

- [ ] Login page displays correctly (Serbian text)
- [ ] Google OAuth flow works
- [ ] Redirects to dashboard after login
- [ ] Sidebar navigation works
- [ ] All menu items navigate correctly
- [ ] Logout works
- [ ] Protected routes redirect to login
- [ ] No console errors in browser
- [ ] No errors in terminal

## Next Steps After Successful Test

Once Phase 1 testing is successful, we can proceed to Phase 2:
- Auto-create teacher profile on first login
- Complete dashboard layout
- Add user profile display

## Need Help?

If you encounter issues:
1. Check browser console (F12 → Console)
2. Check terminal output
3. Verify all environment variables are set
4. Check Supabase project status
5. Verify Google OAuth credentials

