/**
 * Bonus Service
 * 
 * Purpose: Handle daily bonus rewards and claims
 * 
 * Features:
 * - Daily bonus claim (100 coins per day)
 * - One claim per 24 hours
 * - Bonus claim history tracking
 * - Streak tracking
 */

const { query } = require('../config/database');
const { ERROR_CODES, GAME_CONFIG } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');
const walletService = require('./walletService');

/**
 * Check if user can claim daily bonus
 * 
 * Rules:
 * - Only one claim per 24 hours
 * - Must wait until next day (UTC)
 * 
 * @param {number} userId - User ID
 * @returns {Promise<Object>} { canClaim: boolean, nextClaimTime: Date }
 */
const canClaimBonus = async (userId) => {
  try {
    const result = await query(
      `SELECT claimed_at FROM daily_bonuses 
       WHERE user_id = $1 
       ORDER BY claimed_at DESC 
       LIMIT 1`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      // Never claimed before
      return { canClaim: true, nextClaimTime: null };
    }
    
    const lastClaim = new Date(result.rows[0].claimed_at);
    const now = new Date();
    const hoursSinceClaim = (now - lastClaim) / (1000 * 60 * 60);
    
    if (hoursSinceClaim >= 24) {
      return { canClaim: true, nextClaimTime: null };
    }
    
    const nextClaimTime = new Date(lastClaim.getTime() + 24 * 60 * 60 * 1000);
    return { canClaim: false, nextClaimTime };
  } catch (error) {
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Claim daily bonus
 * 
 * Process:
 * 1. Check if bonus can be claimed
 * 2. Add bonus coins to wallet
 * 3. Record bonus claim
 * 4. Update user stats
 * 
 * @param {number} userId - User ID
 * @returns {Promise<Object>} { bonus: amount, newBalance: coins }
 * @throws {ApiError} If bonus already claimed today
 */
const claimDailyBonus = async (userId) => {
  try {
    // Check if can claim
    const { canClaim, nextClaimTime } = await canClaimBonus(userId);
    
    if (!canClaim) {
      const error = new ApiError(ERROR_CODES.BONUS_ALREADY_CLAIMED, 400);
      error.nextClaimTime = nextClaimTime;
      throw error;
    }
    
    const bonusAmount = parseInt(process.env.DAILY_BONUS_COINS) || 100;
    
    // Add coins to wallet
    const newBalance = await walletService.addCoins(userId, bonusAmount);
    
    // Record bonus claim
    await query(
      'INSERT INTO daily_bonuses (user_id, bonus_amount) VALUES ($1, $2)',
      [userId, bonusAmount]
    );
    
    return {
      bonus: bonusAmount,
      newBalance,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Get bonus claim history for user
 * 
 * @param {number} userId - User ID
 * @param {number} limit - Number of recent claims to return
 * @returns {Promise<Array>} Array of bonus claims
 */
const getBonusHistory = async (userId, limit = 30) => {
  try {
    const result = await query(
      `SELECT id, bonus_amount, claimed_at 
       FROM daily_bonuses 
       WHERE user_id = $1 
       ORDER BY claimed_at DESC 
       LIMIT $2`,
      [userId, limit]
    );
    
    return result.rows;
  } catch (error) {
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Get consecutive daily claim streak
 * 
 * Calculates how many consecutive days user has claimed bonus
 * 
 * @param {number} userId - User ID
 * @returns {Promise<Object>} { streak: days, lastClaimDate: Date }
 */
const getDailyStreak = async (userId) => {
  try {
    const result = await query(
      `SELECT claimed_at FROM daily_bonuses 
       WHERE user_id = $1 
       ORDER BY claimed_at DESC 
       LIMIT 7`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      return { streak: 0, lastClaimDate: null };
    }
    
    let streak = 1;
    let lastDate = new Date(result.rows[0].claimed_at);
    lastDate.setHours(0, 0, 0, 0);
    
    for (let i = 1; i < result.rows.length; i++) {
      const currentDate = new Date(result.rows[i].claimed_at);
      currentDate.setHours(0, 0, 0, 0);
      
      const dayDiff = (lastDate - currentDate) / (1000 * 60 * 60 * 24);
      
      if (dayDiff === 1) {
        streak++;
        lastDate = currentDate;
      } else {
        break;
      }
    }
    
    return {
      streak,
      lastClaimDate: new Date(result.rows[0].claimed_at),
    };
  } catch (error) {
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

module.exports = {
  canClaimBonus,
  claimDailyBonus,
  getBonusHistory,
  getDailyStreak,
};
