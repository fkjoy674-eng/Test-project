/**
 * Backend README
 * 
 * Casino Educational App - Node.js Express Backend
 * 
 * Complete REST API for virtual casino games using educational virtual coins
 */

# Casino EDU App - Backend API

## Overview

RESTful API server built with Node.js and Express for a casino simulation educational app.
All games use virtual coins with no real-money transactions.

## Architecture

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.js   # PostgreSQL connection pool
│   │   └── constants.js  # Game rules and constants
│   ├── middleware/       # Express middleware
│   │   ├── auth.js       # JWT authentication
│   │   ├── errorHandler.js
│   │   └── cors.js       # CORS configuration
│   ├── controllers/      # HTTP request handlers
│   ├── services/         # Business logic
│   │   ├── authService.js
│   │   ├── gameService.js
│   │   ├── walletService.js
│   │   ├── bonusService.js
│   │   ├── leaderboardService.js
│   │   └── achievementService.js
│   ├── models/          # Data models
│   ├── validators/      # Input validation schemas
│   ├── routes/          # API route definitions
│   ├── utils/           # Helper functions
│   │   └── randomizer.js # Cryptographic RNG
│   ├── database/        # DB migrations and seeds
│   └── server.js        # Express app setup
├── tests/               # Test suites
├── package.json         # Dependencies
├── .env.example         # Environment template
└── README.md
```

## Installation

### Prerequisites
- Node.js 16+
- PostgreSQL 12+
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your database credentials

# Run migrations
npm run migrate

# (Optional) Seed sample data
node src/database/migrate.js --seed

# Start development server
npm run dev

# Start production server
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile

### Games
- `POST /api/games/coin-flip` - Play coin flip
- `POST /api/games/dice-roll` - Play dice roll
- `POST /api/games/roulette` - Play roulette
- `POST /api/games/slot-machine` - Play slots
- `POST /api/games/blackjack` - Play blackjack
- `GET /api/games/history` - Get game history

### Wallet
- `GET /api/wallet/balance` - Get balance
- `GET /api/wallet/stats` - Get statistics

### Bonus
- `POST /api/bonus/claim` - Claim daily bonus
- `GET /api/bonus/status` - Get bonus status
- `GET /api/bonus/history` - Get claim history

### Leaderboard
- `GET /api/leaderboard/top` - Get top players
- `GET /api/leaderboard/rank` - Get user rank
- `GET /api/leaderboard/full` - Get full leaderboard

### Achievements
- `GET /api/achievements` - Get user achievements
- `GET /api/achievements/points` - Get total points

## Database Schema

### Tables
1. **users** - User accounts and statistics
2. **wallets** - Virtual coin balances
3. **game_results** - Individual game outcomes
4. **achievements** - Unlocked achievements
5. **daily_bonuses** - Bonus claim history
6. **leaderboard_cache** - Cached rankings
7. **player_settings** - User preferences

## Security Features

- JWT authentication with expiration
- Password hashing with bcrypt
- Input validation with Joi
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- SQL injection prevention
- XSS protection (Helmet)
- Secure random number generation

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

## Game Rules

### Coin Flip
- 50/50 probability
- Win: 2x bet
- Lose: 0x bet

### Dice Roll
- Roll 1-6
- Payout based on result (0-6x)

### Roulette
- European wheel (0-36)
- Number bet: 36x payout
- Red/Black: 2x payout

### Slot Machine
- 3 reels, 7 symbols
- Jackpot: All 3 match (1000x)
- Small win: 2 match (2x)

### Blackjack
- Play against AI dealer
- Win: 1.5x bet
- Lose: 0x bet

## Environment Variables

```env
NODE_ENV=development
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=casino_edu_db
DB_USER=postgres
DB_PASSWORD=password123

# JWT
JWT_SECRET=your_secret_key
JWT_EXPIRY=7d

# Game Config
INITIAL_COINS=1000
DAILY_BONUS_COINS=100
MIN_BET=10
MAX_BET=5000

# Security
RATE_LIMIT_MAX_REQUESTS=100
CORS_ORIGIN=http://localhost:8080
```

## Performance

- Connection pooling (max 20 connections)
- Query result caching
- Indexed database queries
- Gzip compression
- Request rate limiting

## Error Handling

All errors return consistent JSON format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "status": 400
  }
}
```

## Development

### Code Style
- Comprehensive JSDoc comments
- MVVM/Clean architecture
- Separation of concerns
- Error handling on all endpoints

### Running Locally

```bash
# Development with hot reload
npm run dev

# Production build
npm start

# Linting
npm run lint
```

## Deployment

### Docker

```bash
docker-compose up -d
```

### Environment
Set all `.env` variables before deployment

### Database Migrations
```bash
npm run migrate
```

## Contributing

1. Create feature branch
2. Add tests
3. Follow code style
4. Create pull request

## License

Educational Use Only
