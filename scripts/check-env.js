#!/usr/bin/env node

/**
 * Quick script to verify environment variables are set
 */

require('dotenv').config();

const requiredEnvVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'DATABASE_URL',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'NEXT_PUBLIC_APP_URL',
]

console.log('🔍 Checking environment variables...\n')

const missing = []
const present = []

requiredEnvVars.forEach((varName) => {
  const value = process.env[varName]
  if (!value || value.includes('your_') || value.includes('xxxxx')) {
    missing.push(varName)
    console.log(`❌ ${varName}: NOT SET or placeholder value`)
  } else {
    present.push(varName)
    // Show first/last few chars for security
    const displayValue = value.length > 20 
      ? `${value.substring(0, 10)}...${value.substring(value.length - 5)}`
      : '***'
    console.log(`✅ ${varName}: ${displayValue}`)
  }
})

console.log('\n' + '='.repeat(50))

if (missing.length > 0) {
  console.log(`\n⚠️  Missing or incomplete: ${missing.length} variable(s)`)
  console.log('\nPlease update your .env file with actual values.')
  console.log('See TESTING_PHASE1.md for setup instructions.\n')
  process.exit(1)
} else {
  console.log('\n✅ All required environment variables are set!')
  console.log('\nYou can now run: npm run dev\n')
  process.exit(0)
}

