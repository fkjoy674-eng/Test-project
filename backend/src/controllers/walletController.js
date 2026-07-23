/**
 * Wallet Controller
 * 
 * Purpose: HTTP request handlers for wallet/balance endpoints
 * 
 * Endpoints:
 * - GET /api/wallet/balance
 * - GET /api/wallet/stats
 */

const walletService = require('../services/walletService');
const { query } = require('../config/database');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Get wallet balance
 * 
 * GET /api/wallet/balance
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const getBalance = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const wallet = await walletService.getWalletBalance(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: wallet,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get wallet statistics
 * 
 * GET /api/wallet/stats
 * Returns: coins, win/loss stats, streaks
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const result = await query(
      `SELECT 
        total_coins,
        lifetime_wins,
        lifetime_losses,
        total_games_played,
        current_streak,
        best_streak,
        CASE 
          WHEN total_games_played = 0 THEN 0
          ELSE ROUND((lifetime_wins::float / total_games_played * 100)::numeric, 2)
        END as win_rate
       FROM users
       WHERE id = $1`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'USER_001', message: 'User not found' },
      });
    }
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBalance,
  getStats,
};
