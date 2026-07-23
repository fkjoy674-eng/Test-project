# Casino EDU App - Complete API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "username": "player123",
  "email": "player@casino.edu",
  "password": "SecurePass123!"
}

Response 201:
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "username": "player123",
    "email": "player@casino.edu",
    "total_coins": 1000,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "username": "player123",
  "password": "SecurePass123!"
}

Response 200:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "player123",
      "email": "player@casino.edu",
      "total_coins": 1000
    }
  }
}
```

### Get Profile
```http
GET /auth/profile
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": {
    "id": 1,
    "username": "player123",
    "email": "player@casino.edu",
    "total_coins": 1000,
    "lifetime_wins": 500,
    "lifetime_losses": 300,
    "total_games_played": 100,
    "best_streak": 8,
    "current_streak": 2,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

---

## Game Endpoints

### Coin Flip
```http
POST /games/coin-flip
Authorization: Bearer <token>
Content-Type: application/json

{
  "betAmount": 100,
  "choice": "heads"
}

Response 200:
{
  "success": true,
  "data": {
    "game": "coin_flip",
    "playerChoice": "heads",
    "result": "heads",
    "won": true,
    "betAmount": 100,
    "payout": 200,
    "balanceAfter": 1100
  }
}
```

### Dice Roll
```http
POST /games/dice-roll
Authorization: Bearer <token>
Content-Type: application/json

{
  "betAmount": 50
}

Response 200:
{
  "success": true,
  "data": {
    "game": "dice_roll",
    "diceRoll": 5,
    "multiplier": 5,
    "won": true,
    "betAmount": 50,
    "payout": 250,
    "balanceAfter": 1200
  }
}
```

### Roulette
```http
POST /games/roulette
Authorization: Bearer <token>
Content-Type: application/json

{
  "betAmount": 100,
  "betType": "red",
  "betValue": null
}

Response 200:
{
  "success": true,
  "data": {
    "game": "roulette",
    "rouletteNumber": 7,
    "rouletteColor": "red",
    "betType": "red",
    "won": true,
    "multiplier": 2,
    "betAmount": 100,
    "payout": 200,
    "balanceAfter": 1300
  }
}
```

### Slot Machine
```http
POST /games/slot-machine
Authorization: Bearer <token>
Content-Type: application/json

{
  "betAmount": 50
}

Response 200:
{
  "success": true,
  "data": {
    "game": "slot_machine",
    "reels": ["🍒", "🍒", "🍒"],
    "isJackpot": true,
    "multiplier": 1000,
    "won": true,
    "betAmount": 50,
    "payout": 50000,
    "balanceAfter": 51250
  }
}
```

### Blackjack
```http
POST /games/blackjack
Authorization: Bearer <token>
Content-Type: application/json

{
  "betAmount": 100,
  "playerActions": []
}

Response 200:
{
  "success": true,
  "data": {
    "game": "blackjack",
    "won": true,
    "multiplier": 1.5,
    "betAmount": 100,
    "payout": 150,
    "balanceAfter": 1150
  }
}
```

### Get Game History
```http
GET /games/history?limit=50&offset=0&gameType=coin_flip
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": {
    "games": [
      {
        "id": 1,
        "user_id": 1,
        "game_type": "coin_flip",
        "bet_amount": 100,
        "payout_amount": 200,
        "win": true,
        "created_at": "2024-01-01T00:00:00Z"
      }
    ],
    "total": 50,
    "limit": 50,
    "offset": 0
  }
}
```

---

## Wallet Endpoints

### Get Balance
```http
GET /wallet/balance
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": {
    "id": 1,
    "user_id": 1,
    "balance": 1000,
    "last_updated": "2024-01-01T00:00:00Z"
  }
}
```

### Get Statistics
```http
GET /wallet/stats
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": {
    "total_coins": 1000,
    "lifetime_wins": 500,
    "lifetime_losses": 300,
    "total_games_played": 100,
    "current_streak": 2,
    "best_streak": 8,
    "win_rate": 50.00
  }
}
```

---

## Bonus Endpoints

### Claim Daily Bonus
```http
POST /bonus/claim
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "message": "Daily bonus claimed successfully",
  "data": {
    "bonus": 100,
    "newBalance": 1100
  }
}

Error 400:
{
  "success": false,
  "error": {
    "code": "BONUS_001",
    "message": "Daily bonus already claimed"
  }
}
```

### Get Bonus Status
```http
GET /bonus/status
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": {
    "canClaim": true,
    "nextClaimTime": null,
    "currentStreak": 7,
    "lastClaimDate": "2024-01-01T00:00:00Z"
  }
}
```

### Get Bonus History
```http
GET /bonus/history?limit=30
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "bonus_amount": 100,
      "claimed_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

## Leaderboard Endpoints

### Get Top Players
```http
GET /leaderboard/top?limit=100&offset=0

Response 200:
{
  "success": true,
  "data": [
    {
      "rank": 1,
      "id": 1,
      "username": "lucky_player",
      "total_coins": 15000,
      "lifetime_wins": 8000,
      "total_games_played": 250,
      "current_streak": 5,
      "best_streak": 15
    }
  ]
}
```

### Get User Rank
```http
GET /leaderboard/rank
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": {
    "rank": 42,
    "totalPlayers": 1000,
    "percentile": 95.8
  }
}
```

### Get Full Leaderboard
```http
GET /leaderboard/full
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": {
    "topPlayers": [...],
    "userPosition": {...},
    "surroundingPlayers": [...]
  }
}
```

---

## Achievement Endpoints

### Get Achievements
```http
GET /achievements
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "achievement_id": "first_game",
      "achievement_name": "First Bet",
      "achievement_description": "Play your first game",
      "points": 10,
      "unlocked_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### Get Achievement Points
```http
GET /achievements/points
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "data": {
    "totalPoints": 150
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": {
    "code": "VAL_001",
    "message": "Validation error",
    "status": 400
  }
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": {
    "code": "AUTH_002",
    "message": "Invalid or expired token",
    "status": 401
  }
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": {
    "code": "USER_001",
    "message": "User not found",
    "status": 404
  }
}
```

---

## Rate Limiting

API enforces rate limiting: **100 requests per 15 minutes** per IP address.

Response headers:
```
RateLimit-Limit: 100
RateLimit-Remaining: 95
RateLimit-Reset: 1640995200
```

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@casino.edu","password":"Test123!"}'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"Test123!"}'
```

### Play Coin Flip
```bash
TOKEN="your_jwt_token_here"
curl -X POST http://localhost:3000/api/games/coin-flip \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"betAmount":100,"choice":"heads"}'
```

---

## Webhook Responses

All responses follow standard format:

**Success:**
```json
{
  "success": true,
  "data": { /* response data */ }
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

---

## Performance Tips

1. Cache leaderboard locally (updates every 5 minutes)
2. Implement local game history pagination
3. Store JWT token securely
4. Refresh token before expiration
5. Batch game requests when possible

---

## Support

For API issues or questions, refer to `/backend/README.md`
