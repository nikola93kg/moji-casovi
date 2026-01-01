#!/usr/bin/env node

/**
 * Helper script to add missing Supabase environment variables
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env');

// Supabase project details
const SUPABASE_CONFIG = {
  URL: 'https://peslwpdnolicssrputzp.supabase.co',
  ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlc2x3cGRub2xpY3NzcnB1dHpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1Mzg5NTcsImV4cCI6MjA4MDExNDk1N30.yYfMzfP7XlKapFUzNH7p_zDP3BAQE6KIbfAMdInUO4k',
};

console.log('🔧 Adding Supabase environment variables...\n');

// Read current .env
let envContent = fs.existsSync(envPath) 
  ? fs.readFileSync(envPath, 'utf8')
  : '';

// Add or update NEXT_PUBLIC_SUPABASE_URL
if (envContent.includes('NEXT_PUBLIC_SUPABASE_URL=')) {
  envContent = envContent.replace(
    /NEXT_PUBLIC_SUPABASE_URL=.*/,
    `NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_CONFIG.URL}`
  );
} else {
  envContent += `\nNEXT_PUBLIC_SUPABASE_URL=${SUPABASE_CONFIG.URL}\n`;
}

// Add or update NEXT_PUBLIC_SUPABASE_ANON_KEY
if (envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY=')) {
  envContent = envContent.replace(
    /NEXT_PUBLIC_SUPABASE_ANON_KEY=.*/,
    `NEXT_PUBLIC_SUPABASE_ANON_KEY=${SUPABASE_CONFIG.ANON_KEY}`
  );
} else {
  envContent += `\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${SUPABASE_CONFIG.ANON_KEY}\n`;
}

// Add NEXT_PUBLIC_APP_URL if missing
if (!envContent.includes('NEXT_PUBLIC_APP_URL=')) {
  envContent += `\nNEXT_PUBLIC_APP_URL=http://localhost:3000\n`;
} else {
  // Update if it's a placeholder
  if (envContent.includes('NEXT_PUBLIC_APP_URL=your_') || envContent.includes('NEXT_PUBLIC_APP_URL=http://localhost')) {
    envContent = envContent.replace(
      /NEXT_PUBLIC_APP_URL=.*/,
      `NEXT_PUBLIC_APP_URL=http://localhost:3000`
    );
  }
}

// Check if SUPABASE_SERVICE_ROLE_KEY needs to be added
if (!envContent.includes('SUPABASE_SERVICE_ROLE_KEY=')) {
  console.log('⚠️  SUPABASE_SERVICE_ROLE_KEY is missing.');
  console.log('   You need to get this from Supabase Dashboard:');
  console.log('   → Settings → API → service_role key\n');
  console.log('   Add it manually to .env as:');
  console.log('   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here\n');
} else {
  const serviceRoleMatch = envContent.match(/SUPABASE_SERVICE_ROLE_KEY=(.*)/);
  if (serviceRoleMatch && (serviceRoleMatch[1].includes('your_') || serviceRoleMatch[1].includes('xxxxx'))) {
    console.log('⚠️  SUPABASE_SERVICE_ROLE_KEY needs to be updated.');
    console.log('   Get it from: Settings → API → service_role key\n');
  }
}

// Write updated .env
fs.writeFileSync(envPath, envContent);

console.log('✅ Added to .env:');
console.log(`   NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_CONFIG.URL}`);
console.log(`   NEXT_PUBLIC_SUPABASE_ANON_KEY=${SUPABASE_CONFIG.ANON_KEY.substring(0, 20)}...`);
console.log(`   NEXT_PUBLIC_APP_URL=http://localhost:3000\n`);

console.log('📋 Still needed:');
console.log('   SUPABASE_SERVICE_ROLE_KEY - Get from Supabase Dashboard\n');

console.log('🔍 Verify with: npm run check-env\n');

