# Phase 1 Testing Checklist

## Pre-Testing Setup

- [ ] Supabase project created
- [ ] Supabase API keys obtained (URL, anon key, service_role key)
- [ ] Database connection string obtained
- [ ] Google OAuth credentials created
- [ ] Google Calendar API enabled
- [ ] Supabase Google provider configured
- [ ] `.env` file created with all values filled in

## Quick Verification

Run this command to check your environment:
```bash
npm run check-env
```

All variables should show ✅ before proceeding.

## Testing Steps

### 1. Database Setup
```bash
npm run db:push
```
- [ ] Command completes successfully
- [ ] No errors in output
- [ ] Tables created in Supabase (check Supabase dashboard → Table Editor)

### 2. Start Application
```bash
npm run dev
```
- [ ] Server starts without errors
- [ ] Shows "Ready" message
- [ ] Local URL: http://localhost:3000

### 3. Login Page Test
- [ ] Navigate to http://localhost:3000
- [ ] Redirects to `/login` automatically
- [ ] Login page displays:
  - [ ] "Moji Casovi" heading
  - [ ] "Upravljanje časovima i plaćanjima" subtitle
  - [ ] "Prijavi se sa Google" button
  - [ ] All text in Serbian

### 4. Authentication Test
- [ ] Click "Prijavi se sa Google"
- [ ] Redirects to Google OAuth consent screen
- [ ] Select Google account
- [ ] Grant permissions
- [ ] Redirects back to application
- [ ] Lands on `/dashboard` page

### 5. Dashboard Test
- [ ] Dashboard page loads
- [ ] Sidebar visible on left:
  - [ ] "Moji Casovi" logo/title
  - [ ] "Dashboard" menu item (active/highlighted)
  - [ ] "Učenici" menu item
  - [ ] "Časovi" menu item
  - [ ] "Podešavanja" menu item
- [ ] Topbar visible at top:
  - [ ] User avatar/icon
- [ ] Main content area shows:
  - [ ] "Dashboard" heading
  - [ ] "Dobrodošli u Moji Casovi" text

### 6. Navigation Test
- [ ] Click "Učenici" → navigates to `/dashboard/students`
  - [ ] Page shows "Učenici" heading
  - [ ] Menu item highlighted
- [ ] Click "Časovi" → navigates to `/dashboard/lessons`
  - [ ] Page shows "Časovi" heading
  - [ ] Menu item highlighted
- [ ] Click "Podešavanja" → navigates to `/dashboard/settings`
  - [ ] Page shows "Podešavanja" heading
  - [ ] Menu item highlighted
- [ ] Click "Dashboard" → navigates to `/dashboard`
  - [ ] Returns to dashboard page

### 7. Logout Test
- [ ] Click user avatar in topbar
- [ ] Menu opens with "Odjavi se" option
- [ ] Click "Odjavi se"
- [ ] Redirects to `/login` page
- [ ] Session cleared (can verify by checking browser)

### 8. Protected Routes Test
- [ ] While logged out, try accessing http://localhost:3000/dashboard
- [ ] Should redirect to `/login`
- [ ] After login, try accessing `/login` directly
- [ ] Should redirect to `/dashboard`

### 9. Browser Console Check
- [ ] Open browser DevTools (F12)
- [ ] Check Console tab
- [ ] No red errors
- [ ] No warnings (yellow warnings are usually OK)

### 10. Terminal Check
- [ ] Check terminal where `npm run dev` is running
- [ ] No error messages
- [ ] Only normal Next.js compilation messages

## Success Criteria

✅ All checklist items completed  
✅ No console errors  
✅ No terminal errors  
✅ Authentication flow works end-to-end  
✅ Navigation works correctly  
✅ Protected routes work  
✅ UI displays in Serbian  

## If Something Fails

1. **Check environment variables:**
   ```bash
   npm run check-env
   ```

2. **Check database connection:**
   - Verify `DATABASE_URL` in `.env`
   - Check Supabase project is active
   - Verify tables exist in Supabase dashboard

3. **Check OAuth setup:**
   - Verify redirect URIs match exactly
   - Check Google OAuth credentials are correct
   - Verify Supabase Google provider is enabled

4. **Common issues:**
   - Clear browser cache and cookies
   - Restart dev server
   - Check `.env` file has no syntax errors
   - Verify all npm packages installed: `npm install`

## Ready for Phase 2?

Once all tests pass, you're ready to proceed to Phase 2:
- Auto-create teacher profile on first login
- Complete dashboard with real data
- Add user profile information

