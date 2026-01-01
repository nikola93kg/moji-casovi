# Quick Start - Testing Phase 1

## Prerequisites Setup (One-Time)

### 1. Supabase Setup (5 minutes)
1. Create account at https://supabase.com
2. Create new project → Save database password
3. Get credentials from **Settings → API**:
   - Project URL
   - anon public key
   - service_role key
4. Get database URL from **Settings → Database** (Connection string → URI)
5. Enable Google provider in **Authentication → Providers → Google**

### 2. Google OAuth Setup (5 minutes)
1. Go to https://console.cloud.google.com/
2. Create/select project
3. Enable **Google Calendar API** (APIs & Services → Library)
4. Create OAuth 2.0 credentials (APIs & Services → Credentials):
   - Type: Web application
   - Redirect URIs:
     - `http://localhost:3000/api/auth/callback`
     - `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
5. Copy Client ID and Secret
6. Add them to Supabase Google provider settings

### 3. Configure .env File

Your `.env` file should have:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
DATABASE_URL=postgresql://postgres:PASSWORD@db.xxxxx.supabase.co:5432/postgres
GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxx
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/callback
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Testing Steps

### Step 1: Verify Environment
```bash
npm run check-env
```
Should show ✅ for all variables.

### Step 2: Initialize Database
```bash
npm run db:push
```
This creates all tables in your Supabase database.

### Step 3: Start Dev Server
```bash
npm run dev
```

### Step 4: Test in Browser
1. Open http://localhost:3000
2. Should see login page with "Prijavi se sa Google" button
3. Click button → Google OAuth → Should redirect to dashboard
4. Test navigation (click menu items)
5. Test logout (avatar → Odjavi se)

## Expected Results

✅ Login page displays (Serbian text)  
✅ Google OAuth works  
✅ Redirects to dashboard after login  
✅ Sidebar navigation works  
✅ All pages load  
✅ Logout works  
✅ Protected routes redirect to login  

## Troubleshooting

**"Invalid API key"** → Check `.env` values  
**"Database connection failed"** → Verify `DATABASE_URL` password  
**"OAuth redirect mismatch"** → Check redirect URIs in Google Console  
**"Module not found"** → Run `npm install`  

See `TESTING_PHASE1.md` for detailed troubleshooting.

