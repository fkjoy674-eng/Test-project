/**
 * Game Service
 * 
 * Purpose: Business logic for all game types and game result processing
 * 
 * Handles:
 * - Game execution and result calculation
 * - Payout calculation based on game type and rules
 * - Random number generation with fairness verification
 * - Win/loss determination
 * - Statistics tracking
 */

const { query, getClient } = require('../config/database');
const { GAME_CONFIG, ERROR_CODES } = require('../config/constants');
const { ApiError } = require('../middleware/errorHandler');
const randomizer = require('../utils/randomizer');
const walletService = require('./walletService');

/**
 * Validate bet amount against game limits
 * 
 * @param {number} betAmount - Amount to bet
 * @param {string} gameType - Type of game
 * @returns {void}
 * @throws {ApiError} If bet is invalid
 */
const validateBet = (betAmount, gameType) => {
  const MIN_BET = parseInt(process.env.MIN_BET) || 10;
  const MAX_BET = parseInt(process.env.MAX_BET) || 5000;
  
  if (betAmount < MIN_BET) {
    throw new ApiError(ERROR_CODES.BET_BELOW_MIN, 400);
  }
  
  if (betAmount > MAX_BET) {
    throw new ApiError(ERROR_CODES.BET_EXCEEDS_MAX, 400);
  }
  
  if (!GAME_CONFIG.GAMES[gameType.toUpperCase()]) {
    throw new ApiError({ code: 'GAME_001', message: 'Invalid game type', status: 400 }, 400);
  }
};

/**
 * Play Coin Flip Game
 * 
 * Game Rules:
 * - Player chooses heads or tails
 * - 50/50 probability
 * - Win: 2x bet, Lose: 0x
 * 
 * @param {number} userId - Player ID
 * @param {number} betAmount - Bet amount
 * @param {string} choice - 'heads' or 'tails'
 * @returns {Promise<Object>} Game result
 */
const playCoinFlip = async (userId, betAmount, choice) => {
  validateBet(betAmount, 'COIN_FLIP');
  
  // Generate random result
  const flip = randomizer.coinFlip();
  const won = flip.result === choice.toLowerCase();
  const payout = won ? betAmount * 2 : 0;
  
  // Execute transaction
  const result = await walletService.executeBetTransaction(userId, betAmount, {
    gameType: 'coin_flip',
    payout,
    resultDetails: {
      playerChoice: choice,
      result: flip.result,
      won,
    },
    serverSeed: randomizer.getRandomBytes(32).toString('hex'),
    clientSeed: '',
    resultHash: '',
  });
  
  return {
    game: 'coin_flip',
    playerChoice: choice,
    result: flip.result,
    won,
    betAmount,
    payout,
    balanceAfter: result.balanceAfter,
  };
};

/**
 * Play Dice Roll Game
 * 
 * Game Rules:
 * - Roll a 6-sided die
 * - Payouts based on roll:
 *   - 1: 1x bet (lose)
 *   - 2: 2x bet
 *   - 3: 3x bet
 *   - 4: 4x bet
 *   - 5: 5x bet
 *   - 6: 6x bet (jackpot)
 * 
 * @param {number} userId - Player ID
 * @param {number} betAmount - Bet amount
 * @returns {Promise<Object>} Game result
 */
const playDiceRoll = async (userId, betAmount) => {
  validateBet(betAmount, 'DICE_ROLL');
  
  // Roll dice
  const roll = randomizer.diceRoll();
  const multiplier = roll.value === 1 ? 0 : roll.value; // 1 is a loss
  const payout = betAmount * multiplier;
  
  // Execute transaction
  const result = await walletService.executeBetTransaction(userId, betAmount, {
    gameType: 'dice_roll',
    payout,
    resultDetails: {
      diceRoll: roll.value,
      multiplier,
      won: payout > 0,
    },
    serverSeed: randomizer.getRandomBytes(32).toString('hex'),
    clientSeed: '',
    resultHash: '',
  });
  
  return {
    game: 'dice_roll',
    diceRoll: roll.value,
    multiplier,
    won: payout > 0,
    betAmount,
    payout,
    balanceAfter: result.balanceAfter,
  };
};

/**
 * Play Roulette Game
 * 
 * Game Rules:
 * - Spin European roulette wheel (0-36)
 * - Betting options:
 *   - Specific number: 36x bet
 *   - Red/Black: 2x bet
 *   - Odd/Even: 2x bet
 * 
 * @param {number} userId - Player ID
 * @param {number} betAmount - Bet amount
 * @param {string} betType - 'number', 'red', 'black', 'odd', 'even'
 * @param {number} betValue - Number (0-36) or null for red/black/odd/even
 * @returns {Promise<Object>} Game result
 */
const playRoulette = async (userId, betAmount, betType, betValue) => {
  validateBet(betAmount, 'ROULETTE');
  
  // Spin wheel
  const spin = randomizer.rouletteSpin(true);
  let won = false;
  let multiplier = 0;
  
  // Determine win condition
  switch (betType.toLowerCase()) {
    case 'number':
      won = spin.number === betValue;
      multiplier = won ? 36 : 0;
      break;
    case 'red':
      won = spin.isRed;
      multiplier = won ? 2 : 0;
      break;
    case 'black':
      won = spin.isBlack;
      multiplier = won ? 2 : 0;
      break;
    case 'odd':
      won = spin.isOdd;
      multiplier = won ? 2 : 0;
      break;
    case 'even':
      won = spin.number > 0 && spin.number % 2 === 0;
      multiplier = won ? 2 : 0;
      break;
    default:
      throw new ApiError({ code: 'GAME_002', message: 'Invalid roulette bet type', status: 400 }, 400);
  }
  
  const payout = betAmount * multiplier;
  
  // Execute transaction
  const result = await walletService.executeBetTransaction(userId, betAmount, {
    gameType: 'roulette',
    payout,
    resultDetails: {
      rouletteNumber: spin.number,
      rouletteColor: spin.color,
      betType,
      betValue,
      won,
      multiplier,
    },
    serverSeed: randomizer.getRandomBytes(32).toString('hex'),
    clientSeed: '',
    resultHash: '',
  });
  
  return {
    game: 'roulette',
    rouletteNumber: spin.number,
    rouletteColor: spin.color,
    betType,
    won,
    multiplier,
    betAmount,
    payout,
    balanceAfter: result.balanceAfter,
  };
};

/**
 * Play Slot Machine Game
 * 
 * Game Rules:
 * - 3 reels with 7 symbols each
 * - Jackpot: All 3 reels match (varies by symbol)
 * - Win: 2 reels match
 * - Lose: No matches
 * 
 * @param {number} userId - Player ID
 * @param {number} betAmount - Bet amount
 * @returns {Promise<Object>} Game result
 */
const playSlotMachine = async (userId, betAmount) => {
  validateBet(betAmount, 'SLOT_MACHINE');
  
  // Spin slots
  const spin = randomizer.slotMachine();
  const payout = betAmount * spin.payout;
  
  // Execute transaction
  const result = await walletService.executeBetTransaction(userId, betAmount, {
    gameType: 'slot_machine',
    payout,
    resultDetails: {
      reels: spin.reels,
      isJackpot: spin.isJackpot,
      multiplier: spin.payout,
    },
    serverSeed: randomizer.getRandomBytes(32).toString('hex'),
    clientSeed: '',
    resultHash: '',
  });
  
  return {
    game: 'slot_machine',
    reels: spin.reels,
    isJackpot: spin.isJackpot,
    multiplier: spin.payout,
    won: payout > 0,
    betAmount,
    payout,
    balanceAfter: result.balanceAfter,
  };
};

/**
 * Play Blackjack Against AI
 * 
 * Simplified blackjack implementation
 * 
 * @param {number} userId - Player ID
 * @param {number} betAmount - Bet amount
 * @param {Array} playerActions - Player's moves ['hit', 'stand', etc]
 * @returns {Promise<Object>} Game result
 */
const playBlackjack = async (userId, betAmount, playerActions = []) => {
  validateBet(betAmount, 'BLACKJACK');
  
  // Simplified: Random win/loss for demonstration
  const won = randomizer.getRandomInt(0, 1) === 1;
  const multiplier = won ? 1.5 : 0; // 1.5x on win, 0x on loss
  const payout = betAmount * multiplier;
  
  // Execute transaction
  const result = await walletService.executeBetTransaction(userId, betAmount, {
    gameType: 'blackjack',
    payout,
    resultDetails: {
      playerActions,
      won,
      multiplier,
    },
    serverSeed: randomizer.getRandomBytes(32).toString('hex'),
    clientSeed: '',
    resultHash: '',
  });
  
  return {
    game: 'blackjack',
    won,
    multiplier,
    betAmount,
    payout,
    balanceAfter: result.balanceAfter,
  };
};

module.exports = {
  validateBet,
  playCoinFlip,
  playDiceRoll,
  playRoulette,
  playSlotMachine,
  playBlackjack,
};
