# Casino EDU App - Database Schema

## Database Overview

**Type:** PostgreSQL 12+
**Name:** casino_edu_db

---

## Table: users

Core user account information and statistics.

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  total_coins BIGINT DEFAULT 1000,
  lifetime_wins BIGINT DEFAULT 0,
  lifetime_losses BIGINT DEFAULT 0,
  total_games_played INT DEFAULT 0,
  current_streak INT DEFAULT 0,
  best_streak INT DEFAULT 0,
  last_bonus_claimed TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- `idx_users_username` - Fast username lookups
- `idx_users_email` - Fast email lookups
- `idx_users_created_at` - Sort by registration date

**Constraints:**
- Username minimum 3 characters
- Email format validation
- Total coins cannot be negative

---

## Table: wallets

Current virtual coin balance per user.

```sql
CREATE TABLE wallets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  balance BIGINT DEFAULT 1000 CHECK (balance >= 0),
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- `idx_wallets_user_id` - Fast balance lookups

**Notes:**
- One-to-one relationship with users
- Balance cannot be negative
- Updated on every game transaction

---

## Table: game_results

Individual game outcomes and history.

```sql
CREATE TABLE game_results (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_type VARCHAR(50) NOT NULL,
  bet_amount BIGINT NOT NULL,
  payout_amount BIGINT NOT NULL,
  win BOOLEAN NOT NULL,
  result_data JSONB,
  client_seed VARCHAR(255),
  server_seed VARCHAR(255),
  result_hash VARCHAR(64),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- `idx_game_results_user_id` - Get user's game history
- `idx_game_results_game_type` - Filter by game type
- `idx_game_results_created_at` - Sort by date

**Columns:**
- `game_type` - 'coin_flip', 'dice_roll', 'roulette', 'slot_machine', 'blackjack'
- `result_data` - JSON with game-specific details
- `result_hash` - For provably fair verification

---

## Table: achievements

User achievements and unlocking history.

```sql
CREATE TABLE achievements (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  achievement_id VARCHAR(50) NOT NULL,
  achievement_name VARCHAR(100) NOT NULL,
  achievement_description TEXT,
  points INT DEFAULT 0,
  unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, achievement_id)
);
```

**Indexes:**
- `idx_achievements_user_id` - Get user's achievements
- `idx_achievements_achievement_id` - Filter by achievement type

**Achievement Types:**
- `first_game` - Play first game (10 pts)
- `coin_collector` - 10,000 coins (50 pts)
- `lucky_winner` - 5-game streak (75 pts)
- `high_roller` - 1,000 coin bet (100 pts)
- `blackjack_master` - 10 blackjack wins (150 pts)
- `slot_jackpot` - Hit jackpot (200 pts)
- `daily_devotee` - 7-day bonus streak (50 pts)
- `roulette_lucky` - 5 roulette wins (75 pts)

---

## Table: daily_bonuses

Daily bonus claim history.

```sql
CREATE TABLE daily_bonuses (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bonus_amount INT DEFAULT 100,
  claimed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- `idx_daily_bonuses_user_id` - Get user's bonus history
- `idx_daily_bonuses_claimed_at` - Sort by claim date

**Rules:**
- One claim per 24 hours per user
- Default: 100 coins per claim
- Streak tracked for achievements

---

## Table: leaderboard_cache

Cached leaderboard data (refreshed periodically).

```sql
CREATE TABLE leaderboard_cache (
  rank INT,
  user_id INTEGER,
  username VARCHAR(50),
  total_coins BIGINT,
  total_games_played INT,
  lifetime_wins BIGINT,
  current_streak INT,
  cached_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- `idx_leaderboard_cache_rank` - Sort by rank

**Notes:**
- Refreshed every 5 minutes
- Improves leaderboard query performance
- Can be regenerated from users table

---

## Table: player_settings

User preferences and settings.

```sql
CREATE TABLE player_settings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sound_enabled BOOLEAN DEFAULT true,
  notifications_enabled BOOLEAN DEFAULT true,
  theme VARCHAR(20) DEFAULT 'dark',
  language VARCHAR(5) DEFAULT 'en',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes:**
- `idx_player_settings_user_id` - Get user's settings

**Options:**
- `theme` - 'dark', 'light'
- `language` - 'en', 'es', 'fr'

---

## Entity Relationship Diagram

```
users (1) ──── (1) wallets
  |
  ├─── (1:N) game_results
  ├─── (1:N) achievements
  ├─── (1:N) daily_bonuses
  └─── (1:1) player_settings

leaderboard_cache (cached view of users)
```

---

## Query Examples

### Get user with stats
```sql
SELECT u.*, w.balance
FROM users u
JOIN wallets w ON u.id = w.user_id
WHERE u.id = $1;
```

### Get game history with pagination
```sql
SELECT * FROM game_results
WHERE user_id = $1
ORDER BY created_at DESC
LIMIT 50 OFFSET 0;
```

### Get top players
```sql
SELECT id, username, total_coins, lifetime_wins, total_games_played
FROM users
WHERE is_active = true
ORDER BY total_coins DESC
LIMIT 100;
```

### Calculate win rate
```sql
SELECT 
  user_id,
  COUNT(*) as total_games,
  SUM(CASE WHEN win THEN 1 ELSE 0 END) as wins,
  ROUND(SUM(CASE WHEN win THEN 1 ELSE 0 END)::float / COUNT(*) * 100, 2) as win_rate
FROM game_results
WHERE user_id = $1
GROUP BY user_id;
```

### Get achievement statistics
```sql
SELECT 
  a.achievement_id,
  a.achievement_name,
  COUNT(DISTINCT a.user_id) as users_unlocked,
  AVG(a.points) as avg_points
FROM achievements a
GROUP BY a.achievement_id, a.achievement_name
ORDER BY users_unlocked DESC;
```

---

## Maintenance

### Regular Tasks
- Vacuum and analyze tables weekly
- Refresh leaderboard_cache every 5 minutes
- Archive old game_results (>6 months) quarterly
- Monitor table sizes and indexes

### Backup Strategy
- Full backup: Daily
- Incremental backup: Every 6 hours
- Retention: 30 days

### Performance
- Connection pool: 20 max
- Query timeout: 30 seconds
- Slow query threshold: 1 second

---

## Data Growth Estimates

Assuming 10,000 active users:

| Table | Records | Size |
|-------|---------|------|
| users | 10,000 | ~2 MB |
| wallets | 10,000 | ~1 MB |
| game_results | 5,000,000 | ~500 MB |
| achievements | 50,000 | ~5 MB |
| daily_bonuses | 3,000,000 | ~100 MB |
| leaderboard_cache | 100 | <1 MB |
| player_settings | 10,000 | ~1 MB |

**Total:** ~610 MB (before backups)

---

## Security

- All foreign keys set to CASCADE
- Column-level constraints enforce data integrity
- Passwords hashed with bcrypt (never stored in plaintext)
- JSON data validated before storage
- Regular security audits recommended
