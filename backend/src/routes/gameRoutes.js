/**
 * API Routes - Games
 * 
 * Purpose: Define all game endpoints
 * 
 * Routes:
 * - POST /api/games/coin-flip
 * - POST /api/games/dice-roll
 * - POST /api/games/roulette
 * - POST /api/games/slot-machine
 * - POST /api/games/blackjack
 * - GET /api/games/history
 */

const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');
const { authenticateToken } = require('../middleware/auth');
const { validate } = require('../validators/schema');
const { placeBetSchema } = require('../validators/schema');

// All game routes require authentication
router.use(authenticateToken);

/**
 * POST /api/games/coin-flip
 * Play coin flip game
 * Body: { betAmount, choice }
 */
router.post('/coin-flip', validate(placeBetSchema), gameController.playCoinFlip);

/**
 * POST /api/games/dice-roll
 * Play dice roll game
 * Body: { betAmount }
 */
router.post('/dice-roll', validate(placeBetSchema), gameController.playDiceRoll);

/**
 * POST /api/games/roulette
 * Play roulette game
 * Body: { betAmount, betType, betValue }
 */
router.post('/roulette', validate(placeBetSchema), gameController.playRoulette);

/**
 * POST /api/games/slot-machine
 * Play slot machine game
 * Body: { betAmount }
 */
router.post('/slot-machine', validate(placeBetSchema), gameController.playSlotMachine);

/**
 * POST /api/games/blackjack
 * Play blackjack game
 * Body: { betAmount, playerActions }
 */
router.post('/blackjack', validate(placeBetSchema), gameController.playBlackjack);

/**
 * GET /api/games/history
 * Get game history for current user
 * Query: limit, offset, gameType
 */
router.get('/history', gameController.getGameHistory);

module.exports = router;
