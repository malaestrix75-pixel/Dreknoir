# Dreknoir: Release Your Boundaries 2.0 - Product Requirements Document

## Original Problem Statement
Build a smart AI application that acts as a "Dungeon Master" or "Game Master" for a role-playing game named "Dreknoir: Release your Boundaries 2.0". The AI Game Master is called "Keeper".

## Core Requirements

### User Authentication
- [x] User registration with email/password
- [x] Age verification (13+ required)
- [x] Age group separation (adult vs young_adventurer)
- [x] JWT-based authentication
- [x] Google OAuth social login integration (ready)
- [x] Session management with secure cookies

### Character System
- [x] Character creation wizard (4 steps: Race, Class, Stats, Backstory)
- [x] 22 playable races with unique abilities and XP ratios
- [x] 10 character classes with distinct hit dice and skills
- [x] 7 stats system: STR, DEX, CON, INT, WIS, CHA, LUCK (100 points total)
- [x] Racial stat bonuses applied automatically
- [x] Character sheet display with all stats, abilities, skills
- [x] Character lock rule: One character per active adventure
- [x] No level cap
- [x] **Gold currency system with class-based starting gold**

### Game Session System
- [x] Game lobby for finding/creating sessions
- [x] Host controls (start/end game)
- [x] Age-restricted sessions
- [x] Player join with character selection
- [x] Character lock enforcement
- [x] Message system with player and GM messages
- [x] Real-time polling for multiplayer updates

### Dice Rolling
- [x] All standard dice types: d4, d6, d8, d10, d12, d20, d100
- [x] Multiple dice rolls with modifiers
- [x] **Dice rolling modal on Dashboard with critical hit/fail detection**
- [x] Roll results broadcast to game session

### Gold & Economy System (NEW)
- [x] Starting gold by class (50-150g range)
- [x] Gold displayed on character cards
- [x] Gold purchase packages ($0.99 - $14.99)
- [x] In-game shop with weapons, armor, consumables, skins
- [x] Level-based item restrictions
- [x] Purchase with gold (not directly with real money - prevents pay-to-win)

### Subscription Tiers (Stripe Integration)
- [x] Free: 1 character, 5 AI interactions/day, solo only
- [x] Adventurer ($7.99/mo): 3 characters, 100 AI/day, join multiplayer
- [x] Hero ($14.99/mo): 10 characters, unlimited AI, host games
- [x] Legendary ($24.99/mo): Unlimited characters, exclusive races

### In-Game Store
- [x] Cosmetic items (portraits, dice sets)
- [x] Exclusive content (new races)
- [x] Campaign modules
- [x] **Gold shop items (weapons, armor, potions, skins)**

### PWA Support (NEW)
- [x] Progressive Web App manifest
- [x] Service worker for offline caching
- [x] App icons for all device sizes
- [x] "Add to Home Screen" support for mobile

## Technical Architecture

### Backend (FastAPI)
- **File**: `/app/backend/server.py`
- MongoDB database with Motor async driver
- JWT authentication with bcrypt password hashing
- Emergent Integrations for Google Auth and Stripe

### Frontend (React)
- **Main Router**: `/app/frontend/src/App.js`
- AuthContext for user state management
- Protected routes for authenticated pages
- Shadcn/UI components
- TailwindCSS styling with dark fantasy theme

### Database Collections
- `users`: User accounts with subscription info
- `characters`: Player characters with stats, gold, inventory
- `game_sessions`: Active and completed game sessions
- `payment_transactions`: Stripe payment records

## What's Been Implemented

### Phase 1: Foundation (Complete)
- [x] Project structure setup
- [x] FastAPI backend scaffold
- [x] React frontend with routing
- [x] MongoDB integration
- [x] User authentication (register/login)
- [x] Basic UI theme

### Phase 2: Core Game Features (Complete)
- [x] Character creation wizard
- [x] Character sheet display
- [x] Dashboard with character grid
- [x] Dice rolling API
- [x] **Dice rolling modal on Dashboard**
- [x] Game lobby
- [x] Game session interface

### Phase 3: Economy & Monetization (Complete)
- [x] Subscription tiers defined
- [x] Stripe checkout integration
- [x] **Gold currency system**
- [x] **Gold purchase packages**
- [x] **In-game item shop**
- [x] Payment success flow

### Phase 4: PWA & Polish (Complete)
- [x] PWA manifest and service worker
- [x] App icons generated
- [x] Mobile-optimized viewport

## Upcoming Tasks

### P0 - Critical (Before Launch)
- [ ] **Set up Stripe account and replace test keys**
- [ ] Test complete payment flow with real Stripe account

### P1 - High Priority
- [ ] PvP Arena mode with gold entry fee
- [ ] Item shop frontend page
- [ ] Gold purchase UI
- [ ] AI Keeper conversation testing

### P2 - Medium Priority
- [ ] Human Keeper mode
- [ ] Physical merchandise store integration (later)
- [ ] Character level-up flow

## Stripe Setup Guide

### To connect payments to your bank:
1. Go to https://stripe.com and create an account
2. Complete business verification (takes 1-2 days)
3. In Stripe Dashboard > Developers > API Keys, copy your **live** keys
4. Update `/app/backend/.env`:
   ```
   STRIPE_API_KEY=sk_live_your_actual_key_here
   ```
5. Set up webhook endpoint in Stripe Dashboard pointing to:
   `https://your-domain.com/api/webhook/stripe`

### Revenue tracking:
- Stripe Dashboard shows all transactions, subscriptions, and revenue
- Can export reports and set up automatic payouts to your bank

## Test Credentials
- **Admin/Owner**: `kitsune@dreknoir.com` / `Kitsune2025!` (Legendary tier)
- **Test Player**: `testplayer@dreknoir.com` / `Dragon123!` (Free tier)

## API Endpoints

### Gold & Shop
- GET `/api/shop/gold-packages` - Get gold purchase options
- GET `/api/shop/items` - Get shop items (weapons, armor, etc.)
- POST `/api/shop/buy/{character_id}` - Buy item with gold
- POST `/api/checkout/gold` - Create Stripe checkout for gold

### (Other endpoints remain the same as before)

## Starting Gold by Class
| Class | Starting Gold |
|-------|--------------|
| Warrior | 150g |
| Paladin | 150g |
| Ranger | 100g |
| Mage | 100g |
| Cleric | 100g |
| Rogue | 75g |
| Bard | 75g |
| Sorcerer | 75g |
| Druid | 75g |
| Monk | 50g |

## Gold Packages
| Package | Gold | Price |
|---------|------|-------|
| Gold Pouch | 100g | $0.99 |
| Gold Sack | 500g | $3.99 |
| Gold Chest | 1,200g (+200 bonus) | $7.99 |
| Treasure Hoard | 3,000g (+500 bonus) | $14.99 |
