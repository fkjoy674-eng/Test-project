/**
 * Leaderboard Service
 * 
 * Purpose: Manage player rankings and statistics
 * 
 * Features:
 * - Get top players by coins
 * - Get top players by wins
 * - User ranking calculation
 * - Cached leaderboard for performance
 */

const { query } = require('../config/database');
const { ERROR_CODES } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');

/**
 * Get top players by total coins
 * 
 * @param {number} limit - Number of players to return (default: 100)
 * @param {number} offset - Pagination offset (default: 0)
 * @returns {Promise<Array>} Array of top players
 */
const getTopPlayersByCoin = async (limit = 100, offset = 0) => {
  try {
    const result = await query(
      `SELECT 
        ROW_NUMBER() OVER (ORDER BY total_coins DESC) as rank,
        id,
        username,
        total_coins,
        lifetime_wins,
        lifetime_losses,
        total_games_played,
        current_streak,
        best_streak
       FROM users
       WHERE is_active = true
       ORDER BY total_coins DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    
    return result.rows;
  } catch (error) {
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Get top players by lifetime wins
 * 
 * @param {number} limit - Number of players to return
 * @param {number} offset - Pagination offset
 * @returns {Promise<Array>} Array of top players by wins
 */
const getTopPlayersByWins = async (limit = 100, offset = 0) => {
  try {
    const result = await query(
      `SELECT 
        ROW_NUMBER() OVER (ORDER BY lifetime_wins DESC) as rank,
        id,
        username,
        total_coins,
        lifetime_wins,
        lifetime_losses,
        total_games_played,
        current_streak,
        best_streak
       FROM users
       WHERE is_active = true
       ORDER BY lifetime_wins DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    
    return result.rows;
  } catch (error) {
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Get user's rank and position
 * 
 * @param {number} userId - User ID
 * @returns {Promise<Object>} { rank, totalPlayers, percentile }
 */
const getUserRank = async (userId) => {
  try {
    const result = await query(
      `SELECT 
        (SELECT COUNT(*) FROM users WHERE total_coins > (SELECT total_coins FROM users WHERE id = $1)) + 1 as rank,
        (SELECT COUNT(*) FROM users WHERE is_active = true) as totalPlayers
       FROM users
       WHERE id = $1`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(ERROR_CODES.USER_NOT_FOUND, 404);
    }
    
    const { rank, totalPlayers } = result.rows[0];
    const percentile = ((totalPlayers - rank) / totalPlayers * 100).toFixed(2);
    
    return {
      rank,
      totalPlayers,
      percentile: parseFloat(percentile),
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

/**
 * Get leaderboard with user's relative position
 * 
 * Shows top players plus user's surrounding ranks
 * 
 * @param {number} userId - User ID
 * @param {number} topLimit - Number of top players to show
 * @param {number} surroundingLimit - Number of players above/below user
 * @returns {Promise<Object>} Leaderboard with user position
 */
const getLeaderboardWithUserPosition = async (userId, topLimit = 50, surroundingLimit = 5) => {
  try {
    // Get top players
    const topResult = await query(
      `SELECT 
        ROW_NUMBER() OVER (ORDER BY total_coins DESC) as rank,
        id,
        username,
        total_coins,
        lifetime_wins,
        total_games_played,
        current_streak,
        best_streak
       FROM users
       WHERE is_active = true
       ORDER BY total_coins DESC
       LIMIT $1`,
      [topLimit]
    );
    
    // Get user's position
    const userResult = await query(
      `SELECT 
        ROW_NUMBER() OVER (ORDER BY total_coins DESC) as rank,
        id,
        username,
        total_coins,
        lifetime_wins,
        total_games_played,
        current_streak,
        best_streak
       FROM users
       WHERE id = $1`,
      [userId]
    );
    
    if (userResult.rows.length === 0) {
      throw new ApiError(ERROR_CODES.USER_NOT_FOUND, 404);
    }
    
    const userRank = userResult.rows[0].rank;
    
    // Get surrounding players
    const surroundingResult = await query(
      `SELECT 
        ROW_NUMBER() OVER (ORDER BY total_coins DESC) as rank,
        id,
        username,
        total_coins,
        lifetime_wins,
        total_games_played,
        current_streak,
        best_streak
       FROM users
       WHERE is_active = true
       ORDER BY total_coins DESC
       LIMIT $1 OFFSET $2`,
      [surroundingLimit * 2 + 1, Math.max(0, userRank - surroundingLimit - 1)]
    );
    
    return {
      topPlayers: topResult.rows,
      userPosition: userResult.rows[0],
      surroundingPlayers: surroundingResult.rows,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(ERROR_CODES.DATABASE_ERROR, 500);
  }
};

module.exports = {
  getTopPlayersByCoin,
  getTopPlayersByWins,
  getUserRank,
  getLeaderboardWithUserPosition,
};
