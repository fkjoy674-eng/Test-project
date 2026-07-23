/**
 * API Routes - Achievements
 * 
 * Purpose: Define achievement endpoints
 * 
 * Routes:
 * - GET /api/achievements
 * - GET /api/achievements/points
 */

const express = require('express');
const router = express.Router();
const achievementController = require('../controllers/achievementController');
const { authenticateToken } = require('../middleware/auth');

// All achievement routes require authentication
router.use(authenticateToken);

/**
 * GET /api/achievements
 * Get user achievements
 */
router.get('/', achievementController.getAchievements);

/**
 * GET /api/achievements/points
 * Get total achievement points
 */
router.get('/points', achievementController.getAchievementPoints);

module.exports = router;
