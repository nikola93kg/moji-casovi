# Testing Guide - Phase 1

## Quick Test Checklist

### 1. ✅ Environment Setup
- All environment variables configured
- Database schema created
- Prisma client generated

### 2. Start Development Server
```bash
npm run dev
```

### 3. Test in Browser

#### Step 1: Open Application
- Navigate to: http://localhost:3000
- **Expected:** Should redirect to `/login` page

#### Step 2: Login Page
- **Expected to see:**
  - "Moji Casovi" heading
  - "Upravljanje časovima i plaćanjima" subtitle
  - "Prijavi se sa Google" button
  - All text in Serbian

#### Step 3: Google OAuth
- Click "Prijavi se sa Google"
- **Expected:**
  - Redirects to Google OAuth consent screen
  - Shows your Google account selection
  - Asks for permissions

#### Step 4: After OAuth
- Select your Google account
- Grant permissions
- **Expected:**
  - Redirects back to application
  - Lands on `/dashboard` page

#### Step 5: Dashboard
- **Expected to see:**
  - Sidebar on left with navigation:
    - Dashboard (active/highlighted)
    - Učenici
    - Časovi
    - Podešavanja
  - Topbar at top with user avatar
  - Main content: "Dashboard" heading and welcome message

#### Step 6: Navigation Test
- Click "Učenici" → Should navigate to students page
- Click "Časovi" → Should navigate to lessons page
- Click "Podešavanja" → Should navigate to settings page
- Click "Dashboard" → Should return to dashboard

#### Step 7: Logout Test
- Click user avatar in topbar
- Click "Odjavi se"
- **Expected:** Redirects to `/login` page

#### Step 8: Protected Routes
- While logged out, try accessing: http://localhost:3000/dashboard
- **Expected:** Should redirect to `/login`

## Common Issues & Solutions

### Issue: "Cannot connect to database"
**Solution:**
- Check `DATABASE_URL` in `.env` has correct password
- Verify Supabase project is active

### Issue: "OAuth redirect mismatch"
**Solution:**
- Check redirect URIs in Google Cloud Console
- Verify Supabase Google provider settings

### Issue: "Module not found"
**Solution:**
```bash
npm install
npm run db:generate
```

### Issue: Login works but dashboard shows error
**Solution:**
- Check browser console (F12) for errors
- Verify database tables exist in Supabase
- Check terminal for server errors

## Success Criteria

✅ Login page displays correctly  
✅ Google OAuth flow works  
✅ Redirects to dashboard after login  
✅ Sidebar navigation works  
✅ All pages load without errors  
✅ Logout works  
✅ Protected routes redirect properly  
✅ No console errors  
✅ No terminal errors  

## Next Steps After Successful Test

Once all tests pass:
1. ✅ Phase 1 complete
2. ⏭️ Proceed to Phase 2: Auto-create teacher profile on first login

