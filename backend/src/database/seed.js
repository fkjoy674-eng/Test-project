/**
 * Database Seeder
 * 
 * Purpose: Populate database with sample data for testing and demonstration
 * 
 * Creates:
 * - 10 sample users with realistic stats
 * - Wallets for each user
 * - Sample game results
 * - Sample achievements
 * - Player settings
 */

const bcrypt = require('bcrypt');
const { query } = require('../config/database');

/**
 * Seed sample users into database
 * 
 * Creates realistic test accounts with various coin balances
 */
const seedUsers = async () => {
  try {
    console.log('👤 Seeding users...');
    
    const sampleUsers = [
      {
        username: 'demo_user',
        email: 'demo@casino.edu',
        password: 'DemoPass123!',
        total_coins: 5000,
        lifetime_wins: 2500,
        lifetime_losses: 1500,
        total_games_played: 100,
        best_streak: 8,
      },
      {
        username: 'lucky_player',
        email: 'lucky@casino.edu',
        password: 'Lucky123!Pass',
        total_coins: 15000,
        lifetime_wins: 8000,
        lifetime_losses: 3000,
        total_games_played: 250,
        best_streak: 15,
      },
      {
        username: 'casual_gamer',
        email: 'casual@casino.edu',
        password: 'Casual123!Pass',
        total_coins: 2000,
        lifetime_wins: 1000,
        lifetime_losses: 800,
        total_games_played: 50,
        best_streak: 5,
      },
    ];
    
    for (const user of sampleUsers) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      
      const result = await query(
        `INSERT INTO users (username, email, password_hash, total_coins, lifetime_wins, lifetime_losses, total_games_played, best_streak)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (username) DO NOTHING
         RETURNING id`,
        [user.username, user.email, hashedPassword, user.total_coins, user.lifetime_wins, user.lifetime_losses, user.total_games_played, user.best_streak]
      );
      
      if (result.rows.length > 0) {
        const userId = result.rows[0].id;
        
        // Create wallet for user
        await query(
          'INSERT INTO wallets (user_id, balance) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [userId, user.total_coins]
        );
        
        // Create player settings
        await query(
          'INSERT INTO player_settings (user_id) VALUES ($1) ON CONFLICT DO NOTHING',
          [userId]
        );
      }
    }
    
    console.log('✅ Users seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding users:', error.message);
  }
};

/**
 * Seed sample game results
 * 
 * Creates history of games played
 */
const seedGameResults = async () => {
  try {
    console.log('🎮 Seeding game results...');
    
    const gameTypes = ['coin_flip', 'dice_roll', 'roulette', 'slot_machine', 'blackjack'];
    const payouts = [0, 10, 20, 50, 100, 200, 1000];
    
    // Get demo user
    const userResult = await query('SELECT id FROM users WHERE username = $1', ['demo_user']);
    
    if (userResult.rows.length === 0) return;
    
    const userId = userResult.rows[0].id;
    
    // Create 20 sample game results
    for (let i = 0; i < 20; i++) {
      const gameType = gameTypes[Math.floor(Math.random() * gameTypes.length)];
      const betAmount = Math.floor(Math.random() * 500) + 50;
      const payoutAmount = payouts[Math.floor(Math.random() * payouts.length)];
      const won = payoutAmount > 0;
      
      await query(
        `INSERT INTO game_results (user_id, game_type, bet_amount, payout_amount, win)
         VALUES ($1, $2, $3, $4, $5)`,
        [userId, gameType, betAmount, payoutAmount, won]
      );
    }
    
    console.log('✅ Game results seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding game results:', error.message);
  }
};

/**
 * Seed sample achievements
 * 
 * Awards some achievements to demo user
 */
const seedAchievements = async () => {
  try {
    console.log('🏆 Seeding achievements...');
    
    const userResult = await query('SELECT id FROM users WHERE username = $1', ['demo_user']);
    
    if (userResult.rows.length === 0) return;
    
    const userId = userResult.rows[0].id;
    
    const achievements = [
      { id: 'first_game', name: 'First Bet', description: 'Play your first game', points: 10 },
      { id: 'coin_collector', name: 'Coin Collector', description: 'Accumulate 10,000 coins', points: 50 },
      { id: 'lucky_winner', name: 'Lucky Winner', description: 'Win 5 games in a row', points: 75 },
    ];
    
    for (const ach of achievements) {
      await query(
        `INSERT INTO achievements (user_id, achievement_id, achievement_name, achievement_description, points)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT DO NOTHING`,
        [userId, ach.id, ach.name, ach.description, ach.points]
      );
    }
    
    console.log('✅ Achievements seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding achievements:', error.message);
  }
};

/**
 * Run all seed functions
 * 
 * @returns {Promise<void>}
 */
const runAllSeeds = async () => {
  try {
    console.log('\n🌱 Starting database seeding...\n');
    await seedUsers();
    await seedGameResults();
    await seedAchievements();
    console.log('\n✅ Database seeding completed successfully!\n');
  } catch (error) {
    console.error('❌ Seeding error:', error);
  }
};

module.exports = {
  seedUsers,
  seedGameResults,
  seedAchievements,
  runAllSeeds,
};
