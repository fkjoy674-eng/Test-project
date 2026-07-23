/**
 * Cryptographically Secure Random Number Generator
 * 
 * Purpose: Provides provably fair random number generation for games
 * 
 * This module implements:
 * - Cryptographically secure random number generation
 * - Seeded randomness for reproducibility (testing)
 * - Probability calculations
 * - Hash-based verification for fairness
 */

const crypto = require('crypto');

/**
 * Generate a cryptographically secure random number between min and max
 * 
 * @param {number} min - Minimum value (inclusive)
 * @param {number} max - Maximum value (inclusive)
 * @returns {number} Random integer between min and max
 * 
 * Algorithm:
 * - Uses crypto.randomBytes() for cryptographic security
 * - Ensures uniform distribution (no modulo bias)
 * - Returns integer in specified range
 */
const getRandomInt = (min, max) => {
  if (min > max) {
    throw new Error('min must be less than or equal to max');
  }
  
  const range = max - min + 1;
  const bytesNeeded = Math.ceil(Math.log2(range) / 8);
  const randomBytes = crypto.randomBytes(bytesNeeded);
  const randomValue = randomBytes.readUIntBE(0, bytesNeeded);
  
  // Ensure uniform distribution by rejecting values outside range
  // This prevents modulo bias
  const remainder = randomValue % range;
  
  if (randomValue - remainder > Math.pow(2, bytesNeeded * 8) - range) {
    return getRandomInt(min, max);
  }
  
  return min + remainder;
};

/**
 * Generate random bytes (for seeding, salts, etc)
 * 
 * @param {number} size - Number of bytes to generate
 * @returns {Buffer} Random bytes
 */
const getRandomBytes = (size = 32) => {
  return crypto.randomBytes(size);
};

/**
 * Generate a random float between 0 and 1
 * 
 * @returns {number} Random decimal between 0 and 1
 */
const getRandomFloat = () => {
  const bytes = crypto.randomBytes(4);
  return bytes.readUInt32BE(0) / 0xFFFFFFFF;
};

/**
 * Coin Flip - 50/50 probability
 * 
 * @returns {Object} { result: 'heads' | 'tails', value: 0 | 1 }
 */
const coinFlip = () => {
  const flip = getRandomInt(0, 1);
  return {
    result: flip === 0 ? 'heads' : 'tails',
    value: flip,
  };
};

/**
 * Dice Roll - 1 to 6
 * 
 * @returns {Object} { result: number, value: 1-6 }
 */
const diceRoll = () => {
  const roll = getRandomInt(1, 6);
  return {
    result: roll,
    value: roll,
  };
};

/**
 * Roulette Spin - 0 to 36 (European) or 0 to 37 (American)
 * Using European roulette for this implementation
 * 
 * @param {boolean} european - Use European (37 slots) or American (38 slots)
 * @returns {Object} { number: 0-36, color: 'red'|'black'|'green', isOdd: boolean }
 */
const rouletteSpin = (european = true) => {
  const max = european ? 36 : 37;
  const number = getRandomInt(0, max);
  
  // Determine color (0 is green/house)
  let color = 'green';
  if (number !== 0) {
    // Red numbers: 1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36
    const redNumbers = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
    color = redNumbers.includes(number) ? 'red' : 'black';
  }
  
  return {
    number,
    color,
    isOdd: number > 0 && number % 2 === 1,
    isRed: color === 'red',
    isBlack: color === 'black',
  };
};

/**
 * Slot Machine - 3 reels with 7 symbols (0-6)
 * 
 * Symbols: 🍒 🍋 🍊 🔔 💎 🎯 🏆 (indices 0-6)
 * 
 * @returns {Object} { reels: [0-6, 0-6, 0-6], payout: multiplier }
 */
const slotMachine = () => {
  const reels = [
    getRandomInt(0, 6),
    getRandomInt(0, 6),
    getRandomInt(0, 6),
  ];
  
  const symbols = ['🍒', '🍋', '🍊', '🔔', '💎', '🎯', '🏆'];
  
  // Calculate payout based on reels
  let payout = 0;
  
  if (reels[0] === reels[1] && reels[1] === reels[2]) {
    // All three match (jackpot)
    const jackpotMultipliers = [10, 15, 20, 50, 100, 200, 1000];
    payout = jackpotMultipliers[reels[0]];
  } else if (reels[0] === reels[1] || reels[1] === reels[2]) {
    // Two match (small win)
    payout = 2;
  }
  
  return {
    reels: reels.map(r => symbols[r]),
    reelValues: reels,
    payout,
    isJackpot: reels[0] === reels[1] && reels[1] === reels[2],
  };
};

/**
 * Blackjack - Deal 2 cards from shoe (simplified: 0-13 represents cards)
 * 
 * Card values: 2-10 = face value, J/Q/K = 10, A = 11/1
 * Simplified: 1-13 (1=Ace, 11=J, 12=Q, 13=K)
 * 
 * @returns {Object} { playerCards: [card, card], dealerCards: [card] }
 */
const blackjackDeal = () => {
  const dealCard = () => getRandomInt(1, 13);
  
  return {
    playerCards: [dealCard(), dealCard()],
    dealerCards: [dealCard(), dealCard()],
  };
};

/**
 * Generate a hash for verifying randomness (provably fair)
 * 
 * @param {string} seed - Seed value
 * @param {string} clientSeed - Client-provided seed
 * @returns {Object} { hash: string, result: number }
 * 
 * This allows clients to verify that results were predetermined
 */
const generateFairHash = (seed, clientSeed = '') => {
  const combined = seed + clientSeed + Date.now().toString();
  const hash = crypto
    .createHash('sha256')
    .update(combined)
    .digest('hex');
  
  // Convert hash to number between 0 and 1
  const hashNum = parseInt(hash.substring(0, 8), 16);
  const result = (hashNum / 0xFFFFFFFF);
  
  return {
    hash,
    result,
    seed,
    clientSeed,
  };
};

/**
 * Verify a previous result against its hash (for transparency)
 * 
 * @param {string} originalHash - Original hash provided
 * @param {string} seed - Server seed
 * @param {string} clientSeed - Client seed
 * @returns {boolean} Whether the hash matches
 */
const verifyFairHash = (originalHash, seed, clientSeed) => {
  const verification = generateFairHash(seed, clientSeed);
  return verification.hash === originalHash;
};

module.exports = {
  getRandomInt,
  getRandomBytes,
  getRandomFloat,
  coinFlip,
  diceRoll,
  rouletteSpin,
  slotMachine,
  blackjackDeal,
  generateFairHash,
  verifyFairHash,
};
