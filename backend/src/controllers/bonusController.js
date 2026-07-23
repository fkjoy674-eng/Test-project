/**
 * Bonus Controller
 * 
 * Purpose: HTTP request handlers for daily bonus endpoints
 * 
 * Endpoints:
 * - POST /api/bonus/claim
 * - GET /api/bonus/status
 * - GET /api/bonus/history
 */

const bonusService = require('../services/bonusService');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Claim daily bonus
 * 
 * POST /api/bonus/claim
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const claimBonus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const result = await bonusService.claimDailyBonus(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Daily bonus claimed successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get bonus claim status
 * 
 * GET /api/bonus/status
 * Returns: canClaim, nextClaimTime, streak
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const getBonusStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const { canClaim, nextClaimTime } = await bonusService.canClaimBonus(userId);
    const { streak, lastClaimDate } = await bonusService.getDailyStreak(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        canClaim,
        nextClaimTime,
        currentStreak: streak,
        lastClaimDate,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get bonus claim history
 * 
 * GET /api/bonus/history?limit=30
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const getBonusHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { limit = 30 } = req.query;
    
    const history = await bonusService.getBonusHistory(userId, parseInt(limit));
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  claimBonus,
  getBonusStatus,
  getBonusHistory,
};
