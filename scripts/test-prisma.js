#!/usr/bin/env node

/**
 * Test Prisma connection
 */

require('dotenv').config();

async function testPrisma() {
  try {
    console.log('🔍 Testing Prisma connection...\n');
    
    // Check DATABASE_URL
    if (!process.env.DATABASE_URL) {
      console.error('❌ DATABASE_URL is not set in .env file');
      process.exit(1);
    }
    
    console.log('✅ DATABASE_URL is set');
    console.log(`   Format: ${process.env.DATABASE_URL.substring(0, 30)}...\n`);
    
    // Test Prisma client
    const { PrismaClient } = require('@prisma/client');
    const { Pool } = require('pg');
    const { PrismaPg } = require('@prisma/adapter-pg');
    
    console.log('📦 Creating PostgreSQL pool...');
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
    
    console.log('📦 Creating Prisma adapter...');
    const adapter = new PrismaPg(pool);
    
    console.log('📦 Creating Prisma client...');
    const prisma = new PrismaClient({
      adapter,
      log: ['error'],
    });
    
    console.log('🔌 Testing database connection...');
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    console.log('✅ Database connection successful!');
    console.log(`   Result: ${JSON.stringify(result)}\n`);
    
    console.log('🔍 Testing teacher table access...');
    const teacherCount = await prisma.teacher.count();
    console.log(`✅ Teacher table accessible!`);
    console.log(`   Total teachers: ${teacherCount}\n`);
    
    await prisma.$disconnect();
    await pool.end();
    
    console.log('✅ All tests passed! Prisma is working correctly.\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error testing Prisma:');
    console.error(error);
    console.error('\n💡 Common issues:');
    console.error('   1. DATABASE_URL format is incorrect');
    console.error('   2. Database password contains special characters');
    console.error('   3. Database is not accessible from your network');
    console.error('   4. Prisma client not generated (run: npm run db:generate)\n');
    process.exit(1);
  }
}

testPrisma();

