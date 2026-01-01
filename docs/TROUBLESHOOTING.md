# Troubleshooting Guide

## Module Format Error (CommonJS vs ES Modules)

If you see this error:
```
Specified module format (CommonJs) is not matching the module format of the source code (EcmaScript Modules)
```

### Solution:

1. **Clear Next.js cache:**
   ```bash
   rm -rf .next
   ```

2. **Verify package.json:**
   - Make sure `package.json` does NOT have `"type": "commonjs"`
   - Next.js uses ES modules by default

3. **Restart dev server:**
   ```bash
   # Stop the current server (Ctrl+C)
   npm run dev
   ```

4. **If error persists, check:**
   - No other `package.json` files in subdirectories with `"type": "commonjs"`
   - All `.ts` and `.tsx` files use ES module syntax (`import`/`export`)

## Build Cache Issues

If builds fail or show outdated errors:

```bash
# Clear all caches
rm -rf .next
rm -rf node_modules/.cache
npm run build
```

## Environment Variables Not Loading

If environment variables aren't being read:

1. **Check .env file exists:**
   ```bash
   ls -la .env
   ```

2. **Verify format:**
   - No spaces around `=`
   - No quotes unless needed
   - No trailing commas

3. **Restart dev server** after changing .env

## Database Connection Issues

If Prisma can't connect:

1. **Check DATABASE_URL format:**
   ```env
   DATABASE_URL=postgresql://postgres:PASSWORD@HOST:5432/postgres
   ```

2. **Verify password encoding:**
   - Special characters may need URL encoding
   - Use `%40` for `@`, `%3A` for `:`, etc.

3. **Test connection:**
   ```bash
   npm run db:push
   ```

## OAuth Redirect Errors

If Google OAuth fails:

1. **Check redirect URIs in Google Cloud Console:**
   - Must match exactly (including http vs https)
   - No trailing slashes

2. **Verify Supabase Google provider:**
   - Settings → Authentication → Providers → Google
   - Client ID and Secret must match

3. **Check .env variables:**
   ```bash
   npm run check-env
   ```

## TypeScript Errors

If TypeScript compilation fails:

1. **Regenerate Prisma client:**
   ```bash
   npm run db:generate
   ```

2. **Check tsconfig.json:**
   - Verify paths are correct
   - Check module resolution settings

3. **Clear TypeScript cache:**
   ```bash
   rm -rf .next
   npm run build
   ```

## Common Issues

### "Module not found"
```bash
npm install
npm run db:generate
```

### "Cannot read property of undefined"
- Check environment variables are set
- Verify database connection
- Check Supabase project is active

### "RLS policy violation"
- Verify user is authenticated
- Check RLS policies in Supabase
- Ensure teacher profile exists

