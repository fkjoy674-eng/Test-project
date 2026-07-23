/**
 * Database Migration Runner
 * 
 * Purpose: Initialize database schema and optionally seed sample data
 * 
 * Run with: node src/database/migrate.js
 */

require('dotenv').config();
const { initializeDatabase } = require('./schema');
const { runAllSeeds } = require('./seed');

/**
 * Main migration function
 * 
 * Steps:
 * 1. Initialize database schema (create tables)
 * 2. Optionally seed sample data
 * 3. Provide feedback on success/failure
 */
const runMigration = async () => {
  try {
    console.log('\n🚀 Casino EDU App - Database Migration\n');
    console.log('Step 1: Creating database schema...');
    await initializeDatabase();
    
    // Check if --seed flag was provided
    const shouldSeed = process.argv.includes('--seed');
    
    if (shouldSeed) {
      console.log('\nStep 2: Seeding sample data...');
      await runAllSeeds();
    }
    
    console.log('\n✅ Migration completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Update .env file with your database credentials');
    console.log('2. Run: npm start');
    console.log('3. API will be available at http://localhost:3000\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    process.exit(1);
  }
};

runMigration();
