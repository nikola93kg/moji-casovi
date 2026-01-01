#!/usr/bin/env node

/**
 * Helper script to update .env file with Supabase credentials
 * Run: node scripts/setup-env.js
 */

const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env');
const envExamplePath = path.join(process.cwd(), '.env.example');

// Supabase project details (already configured)
const SUPABASE_CONFIG = {
  URL: 'https://peslwpdnolicssrputzp.supabase.co',
  ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlc2x3cGRub2xpY3NzcnB1dHpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ1Mzg5NTcsImV4cCI6MjA4MDExNDk1N30.yYfMzfP7XlKapFUzNH7p_zDP3BAQE6KIbfAMdInUO4k',
  DB_HOST: 'db.peslwpdnolicssrputzp.supabase.co',
  DB_PORT: '5432',
  DB_NAME: 'postgres',
};

console.log('🔧 Supabase Environment Setup\n');
console.log('='.repeat(50));

// Check if .env exists
if (!fs.existsSync(envPath)) {
  console.log('⚠️  .env file not found. Creating from .env.example...\n');
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
  } else {
    console.log('❌ .env.example not found. Please create .env manually.');
    process.exit(1);
  }
}

// Read current .env
let envContent = fs.readFileSync(envPath, 'utf8');

// Update Supabase values
envContent = envContent.replace(
  /NEXT_PUBLIC_SUPABASE_URL=.*/,
  `NEXT_PUBLIC_SUPABASE_URL=${SUPABASE_CONFIG.URL}`
);

envContent = envContent.replace(
  /NEXT_PUBLIC_SUPABASE_ANON_KEY=.*/,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY=${SUPABASE_CONFIG.ANON_KEY}`
);

// Update DATABASE_URL pattern (keep password if exists, otherwise use placeholder)
if (envContent.includes('DATABASE_URL=')) {
  const dbUrlMatch = envContent.match(/DATABASE_URL=(.*)/);
  if (dbUrlMatch) {
    const currentUrl = dbUrlMatch[1];
    // If it already has a password, keep it; otherwise use placeholder
    if (currentUrl.includes('[YOUR-PASSWORD]') || currentUrl.includes('password')) {
      envContent = envContent.replace(
        /DATABASE_URL=.*/,
        `DATABASE_URL=postgresql://postgres:[YOUR_DB_PASSWORD]@${SUPABASE_CONFIG.DB_HOST}:${SUPABASE_CONFIG.DB_PORT}/${SUPABASE_CONFIG.DB_NAME}`
      );
    } else if (!currentUrl.includes('peslwpdnolicssrputzp')) {
      // Update host if different
      envContent = envContent.replace(
        /DATABASE_URL=postgresql:\/\/[^@]+@[^:]+:\d+\/[^\s]+/,
        `DATABASE_URL=postgresql://postgres:[YOUR_DB_PASSWORD]@${SUPABASE_CONFIG.DB_HOST}:${SUPABASE_CONFIG.DB_PORT}/${SUPABASE_CONFIG.DB_NAME}`
      );
    }
  }
} else {
  envContent += `\nDATABASE_URL=postgresql://postgres:[YOUR_DB_PASSWORD]@${SUPABASE_CONFIG.DB_HOST}:${SUPABASE_CONFIG.DB_PORT}/${SUPABASE_CONFIG.DB_NAME}\n`;
}

// Write updated .env
fs.writeFileSync(envPath, envContent);

console.log('✅ Updated .env file with Supabase configuration\n');
console.log('📋 Next steps:\n');
console.log('1. Get your Database Password:');
console.log('   → Go to: https://supabase.com/dashboard/project/peslwpdnolicssrputzp');
console.log('   → Settings → Database → Database password');
console.log('   → Replace [YOUR_DB_PASSWORD] in DATABASE_URL\n');

console.log('2. Get your Service Role Key:');
console.log('   → Settings → API → service_role key');
console.log('   → Add to .env as: SUPABASE_SERVICE_ROLE_KEY=your_key_here\n');

console.log('3. Verify setup:');
console.log('   → Run: npm run check-env\n');

console.log('4. Test database connection:');
console.log('   → Run: npm run db:push\n');

