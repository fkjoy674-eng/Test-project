/**
 * Achievement Controller
 * 
 * Purpose: HTTP request handlers for achievement endpoints
 * 
 * Endpoints:
 * - GET /api/achievements
 * - GET /api/achievements/points
 */

const achievementService = require('../services/achievementService');
const { HTTP_STATUS } = require('../config/constants');

/**
 * Get user achievements
 * 
 * GET /api/achievements
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const getAchievements = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const achievements = await achievementService.getUserAchievements(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: achievements,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get total achievement points
 * 
 * GET /api/achievements/points
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 */
const getAchievementPoints = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const totalPoints = await achievementService.getTotalAchievementPoints(userId);
    
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { totalPoints },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAchievements,
  getAchievementPoints,
};
