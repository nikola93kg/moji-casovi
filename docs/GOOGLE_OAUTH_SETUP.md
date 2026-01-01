# Google OAuth Setup Guide

## Quick Setup (Recommended)

### Option 1: Use the Helper Script

Run this command with your credentials:

```bash
node scripts/add-google-oauth.js "YOUR_CLIENT_ID" "YOUR_CLIENT_SECRET"
```

**Example:**
```bash
node scripts/add-google-oauth.js "123456789-abc.apps.googleusercontent.com" "GOCSPX-xyz123secret"
```

### Option 2: Manual Setup

Open your `.env` file and add/update these lines:

```env
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/callback
```

## Verify Setup

After adding the credentials, verify everything is set:

```bash
npm run check-env
```

You should see ✅ for `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

## Important: Configure Supabase Google Provider

After adding credentials to `.env`, you also need to configure Supabase:

1. Go to: https://supabase.com/dashboard/project/peslwpdnolicssrputzp
2. Navigate to **Authentication** → **Providers**
3. Find **Google** and click to enable/edit
4. Enter:
   - **Client ID (for OAuth):** Your Google Client ID
   - **Client Secret (for OAuth):** Your Google Client Secret
5. Click **Save**

## Google OAuth Redirect URIs

Make sure your Google OAuth credentials have these redirect URIs configured:

1. **For Supabase Auth:**
   ```
   https://peslwpdnolicssrputzp.supabase.co/auth/v1/callback
   ```

2. **For Google Calendar OAuth (future use):**
   ```
   http://localhost:3000/api/google/callback
   ```

To add these in Google Cloud Console:
1. Go to: https://console.cloud.google.com/
2. Navigate to **APIs & Services** → **Credentials**
3. Click on your OAuth 2.0 Client ID
4. Under **Authorized redirect URIs**, add both URIs above
5. Click **Save**

## Testing

Once configured, you can test:

1. Start the dev server:
   ```bash
   npm run dev
   ```

2. Open http://localhost:3000
3. Click "Prijavi se sa Google"
4. Should redirect to Google OAuth consent screen
5. After approval, should redirect back to dashboard

## Troubleshooting

**"redirect_uri_mismatch" error:**
- Check redirect URIs in Google Cloud Console match exactly
- Verify Supabase Google provider has correct credentials

**"invalid_client" error:**
- Verify Client ID and Secret are correct
- Check for extra spaces or quotes in `.env` file

**OAuth works but can't access calendar:**
- This is expected - calendar access requires additional OAuth flow (Phase 7)
- Basic Google login should work now

## Next Steps

After Google OAuth is working:
1. ✅ Test login flow
2. ⏭️ Proceed to Phase 2: Auto-create teacher profile on first login

