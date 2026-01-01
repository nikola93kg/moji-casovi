#!/usr/bin/env node

/**
 * Helper script to add Google OAuth credentials to .env file
 * Usage: node scripts/add-google-oauth.js <CLIENT_ID> <CLIENT_SECRET>
 */

const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env');

// Get credentials from command line arguments
const clientId = process.argv[2];
const clientSecret = process.argv[3];

if (!clientId || !clientSecret) {
  console.log('❌ Usage: node scripts/add-google-oauth.js <CLIENT_ID> <CLIENT_SECRET>\n');
  console.log('Example:');
  console.log('  node scripts/add-google-oauth.js "123456789-abc.apps.googleusercontent.com" "GOCSPX-xyz123"\n');
  process.exit(1);
}

// Check if .env exists
if (!fs.existsSync(envPath)) {
  console.log('❌ .env file not found. Please create it first.\n');
  process.exit(1);
}

// Read current .env
let envContent = fs.readFileSync(envPath, 'utf8');

// Update or add GOOGLE_CLIENT_ID
if (envContent.includes('GOOGLE_CLIENT_ID=')) {
  envContent = envContent.replace(
    /GOOGLE_CLIENT_ID=.*/,
    `GOOGLE_CLIENT_ID=${clientId}`
  );
} else {
  envContent += `\nGOOGLE_CLIENT_ID=${clientId}\n`;
}

// Update or add GOOGLE_CLIENT_SECRET
if (envContent.includes('GOOGLE_CLIENT_SECRET=')) {
  envContent = envContent.replace(
    /GOOGLE_CLIENT_SECRET=.*/,
    `GOOGLE_CLIENT_SECRET=${clientSecret}`
  );
} else {
  envContent += `\nGOOGLE_CLIENT_SECRET=${clientSecret}\n`;
}

// Ensure GOOGLE_REDIRECT_URI is set
if (!envContent.includes('GOOGLE_REDIRECT_URI=')) {
  envContent += `\nGOOGLE_REDIRECT_URI=http://localhost:3000/api/google/callback\n`;
}

// Write updated .env
fs.writeFileSync(envPath, envContent);

console.log('✅ Google OAuth credentials added to .env file!\n');
console.log('📋 Added:');
console.log(`   GOOGLE_CLIENT_ID=${clientId}`);
console.log(`   GOOGLE_CLIENT_SECRET=${clientSecret.substring(0, 10)}...`);
console.log(`   GOOGLE_REDIRECT_URI=http://localhost:3000/api/google/callback\n`);

console.log('🔍 Verify with: npm run check-env\n');

