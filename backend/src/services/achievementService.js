/**
 * Achievement Service
 * 
 * Purpose: Manage player achievements and unlocking logic
 * 
 * Features:
 * - Track achievements
 * - Check achievement conditions
 * - Award achievements on milestones
 * - Get user achievements
 */

const { query } = require('../config/database');
const { ACHIEVEMENTS, ERROR_CODES } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');

/**
 * Get all user achievements
 * 
 * @param {number} userId - User ID
 * @returns {Promise<Array>} List of user's achievements
 */
const getUserAchievements = async (userId) => {
  try {
    const result = await query(
      `SELECT * FROM achievements 
       WHERE user_id = $1 
       ORDER BY unlocked_at DESC`,
      [userId]
    );
    
    return result.rows;
  } catch (error) {
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Check if user has specific achievement
 * 
 * @param {number} userId - User ID
 * @param {string} achievementId - Achievement ID
 * @returns {Promise<boolean>} Whether user has achievement
 */
const hasAchievement = async (userId, achievementId) => {
  try {
    const result = await query(
      'SELECT 1 FROM achievements WHERE user_id = $1 AND achievement_id = $2',
      [userId, achievementId]
    );
    
    return result.rows.length > 0;
  } catch (error) {
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Unlock an achievement for user
 * 
 * @param {number} userId - User ID
 * @param {string} achievementId - Achievement ID to unlock
 * @returns {Promise<Object>} Unlocked achievement data
 */
const unlockAchievement = async (userId, achievementId) => {
  try {
    // Check if already has achievement
    const hasIt = await hasAchievement(userId, achievementId);
    if (hasIt) {
      return null; // Already unlocked
    }
    
    // Get achievement details
    const achievement = ACHIEVEMENTS[achievementId];
    if (!achievement) {
      throw new ApiError({ code: 'ACHIEVEMENT_001', message: 'Achievement not found', status: 404 }, 404);
    }
    
    // Insert achievement
    const result = await query(
      `INSERT INTO achievements (user_id, achievement_id, achievement_name, achievement_description, points)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userId, achievement.id, achievement.name, achievement.description, achievement.points]
    );
    
    return result.rows[0];
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Check and award achievements based on user stats
 * 
 * Called after games to check if new achievements are earned
 * 
 * @param {number} userId - User ID
 * @returns {Promise<Array>} Newly unlocked achievements
 */
const checkAndAwardAchievements = async (userId) => {
  try {
    const userResult = await query(
      'SELECT total_coins, lifetime_wins, total_games_played, best_streak FROM users WHERE id = $1',
      [userId]
    );
    
    if (userResult.rows.length === 0) {
      return [];
    }
    
    const user = userResult.rows[0];
    const newAchievements = [];
    
    // Check each achievement condition
    for (const [key, achievement] of Object.entries(ACHIEVEMENTS)) {
      const alreadyHas = await hasAchievement(userId, achievement.id);
      if (alreadyHas) continue;
      
      let shouldUnlock = false;
      
      if (achievement.id === 'first_game' && user.total_games_played >= 1) {
        shouldUnlock = true;
      } else if (achievement.id === 'coin_collector' && user.total_coins >= 10000) {
        shouldUnlock = true;
      } else if (achievement.id === 'lucky_winner' && user.best_streak >= 5) {
        shouldUnlock = true;
      } else if (achievement.id === 'high_roller') {
        // Check if user has placed a 1000+ coin bet
        const betResult = await query(
          'SELECT 1 FROM game_results WHERE user_id = $1 AND bet_amount >= 1000 LIMIT 1',
          [userId]
        );
        shouldUnlock = betResult.rows.length > 0;
      } else if (achievement.id === 'blackjack_master') {
        const wins = await query(
          'SELECT COUNT(*) as count FROM game_results WHERE user_id = $1 AND game_type = $2 AND win = true',
          [userId, 'blackjack']
        );
        shouldUnlock = parseInt(wins.rows[0].count) >= 10;
      }
      
      if (shouldUnlock) {
        const unlocked = await unlockAchievement(userId, achievement.id);
        if (unlocked) {
          newAchievements.push(unlocked);
        }
      }
    }
    
    return newAchievements;
  } catch (error) {
    // Log but don't throw - achievement checking shouldn't break gameplay
    console.error('Error checking achievements:', error);
    return [];
  }
};

/**
 * Get total achievement points for user
 * 
 * @param {number} userId - User ID
 * @returns {Promise<number>} Total points
 */
const getTotalAchievementPoints = async (userId) => {
  try {
    const result = await query(
      'SELECT SUM(points) as total FROM achievements WHERE user_id = $1',
      [userId]
    );
    
    return result.rows[0].total || 0;
  } catch (error) {
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

module.exports = {
  getUserAchievements,
  hasAchievement,
  unlockAchievement,
  checkAndAwardAchievements,
  getTotalAchievementPoints,
};
