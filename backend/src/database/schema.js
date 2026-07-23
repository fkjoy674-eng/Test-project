/**
 * Database Schema and Initialization
 * 
 * Purpose: Create all necessary tables and initialize database
 * 
 * Tables created:
 * 1. users - User accounts and statistics
 * 2. wallets - Virtual coin balances
 * 3. game_results - Individual game outcomes
 * 4. achievements - User achievements tracking
 * 5. daily_bonuses - Bonus claim history
 * 6. leaderboard_cache - Cached leaderboard data
 * 7. player_settings - User preferences
 */

const { query } = require('../config/database');

/**
 * SQL to create all tables
 * 
 * Each table includes:
 * - Primary key for unique identification
 * - Foreign keys for data relationships
 * - Indexes for query performance
 * - Timestamps for audit trail
 * - Constraints for data integrity
 */
const createTablesSQL = `
-- Users table: Core user information and statistics
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  total_coins BIGINT DEFAULT 1000,
  lifetime_wins BIGINT DEFAULT 0,
  lifetime_losses BIGINT DEFAULT 0,
  total_games_played INT DEFAULT 0,
  current_streak INT DEFAULT 0,
  best_streak INT DEFAULT 0,
  last_bonus_claimed TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT username_length CHECK (char_length(username) >= 3),
  CONSTRAINT email_valid CHECK (email LIKE '%@%.%')
);

-- Index for faster user lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at DESC);

-- Wallets table: Current virtual coin balance per user
CREATE TABLE IF NOT EXISTS wallets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  balance BIGINT DEFAULT 1000 CHECK (balance >= 0),
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id);

-- Game results table: Individual game outcomes
CREATE TABLE IF NOT EXISTS game_results (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_type VARCHAR(50) NOT NULL,
  bet_amount BIGINT NOT NULL,
  payout_amount BIGINT NOT NULL,
  win BOOLEAN NOT NULL,
  result_data JSONB,
  client_seed VARCHAR(255),
  server_seed VARCHAR(255),
  result_hash VARCHAR(64),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_game_results_user_id ON game_results(user_id);
CREATE INDEX IF NOT EXISTS idx_game_results_game_type ON game_results(game_type);
CREATE INDEX IF NOT EXISTS idx_game_results_created_at ON game_results(created_at DESC);

-- Achievements table: Track user achievements
CREATE TABLE IF NOT EXISTS achievements (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id VARCHAR(50) NOT NULL,
  achievement_name VARCHAR(100) NOT NULL,
  achievement_description TEXT,
  points INT DEFAULT 0,
  unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, achievement_id)
);

CREATE INDEX IF NOT EXISTS idx_achievements_user_id ON achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_achievements_achievement_id ON achievements(achievement_id);

-- Daily bonuses table: Track daily bonus claims
CREATE TABLE IF NOT EXISTS daily_bonuses (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bonus_amount INT DEFAULT 100,
  claimed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_daily_bonuses_user_id ON daily_bonuses(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_bonuses_claimed_at ON daily_bonuses(claimed_at DESC);

-- Leaderboard cache table: Cached leaderboard for performance
CREATE TABLE IF NOT EXISTS leaderboard_cache (
  rank INT,
  user_id INTEGER,
  username VARCHAR(50),
  total_coins BIGINT,
  total_games_played INT,
  lifetime_wins BIGINT,
  current_streak INT,
  cached_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_cache_rank ON leaderboard_cache(rank);

-- Player settings table: User preferences
CREATE TABLE IF NOT EXISTS player_settings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sound_enabled BOOLEAN DEFAULT true,
  notifications_enabled BOOLEAN DEFAULT true,
  theme VARCHAR(20) DEFAULT 'dark',
  language VARCHAR(5) DEFAULT 'en',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_player_settings_user_id ON player_settings(user_id);
`;

/**
 * Initialize database schema
 * 
 * - Creates all tables if they don't exist
 * - Idempotent: Safe to run multiple times
 * - Includes data integrity checks
 * 
 * @returns {Promise<void>}
 */
const initializeDatabase = async () => {
  try {
    console.log('🗄️  Initializing database schema...');
    await query(createTablesSQL);
    console.log('✅ Database schema initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error.message);
    throw error;
  }
};

/**
 * Drop all tables (for testing/reset)
 * 
 * ⚠️  WARNING: This will delete all data!
 * 
 * @returns {Promise<void>}
 */
const dropAllTables = async () => {
  try {
    const dropSQL = `
      DROP TABLE IF EXISTS player_settings CASCADE;
      DROP TABLE IF EXISTS leaderboard_cache CASCADE;
      DROP TABLE IF EXISTS daily_bonuses CASCADE;
      DROP TABLE IF EXISTS achievements CASCADE;
      DROP TABLE IF EXISTS game_results CASCADE;
      DROP TABLE IF EXISTS wallets CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `;
    
    await query(dropSQL);
    console.log('✅ All tables dropped successfully');
  } catch (error) {
    console.error('❌ Error dropping tables:', error.message);
    throw error;
  }
};

module.exports = {
  initializeDatabase,
  dropAllTables,
};
