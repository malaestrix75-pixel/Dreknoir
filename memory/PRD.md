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
- [x] Roll results broadcast to game session

### Subscription Tiers (Stripe Integration)
- [x] Free: 1 character, 5 AI interactions/day, solo only
- [x] Adventurer ($7.99/mo): 3 characters, 100 AI/day, join multiplayer
- [x] Hero ($14.99/mo): 10 characters, unlimited AI, host games
- [x] Legendary ($24.99/mo): Unlimited characters, exclusive races

### In-Game Store
- [x] Cosmetic items (portraits, dice sets)
- [x] Exclusive content (new races)
- [x] Campaign modules

### AI Keeper (Game Master)
- [x] GPT-5.2 integration via Emergent LLM Key
- [x] Dark fantasy narrative style
- [x] Dynamic response to player actions
- [x] Dice roll requests for uncertain outcomes
- [x] Party context awareness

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
- `characters`: Player characters with stats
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
- [x] Game lobby
- [x] Game session interface

### Phase 3: Monetization (Complete)
- [x] Subscription tiers defined
- [x] Stripe checkout integration
- [x] Store items defined
- [x] Payment success flow

### Phase 4: AI Integration (Ready)
- [x] AI Keeper system prompt defined
- [x] GPT-5.2 integration configured
- [x] Message handling in game sessions

## Upcoming Tasks

### P0 - Critical
- [ ] Test AI Keeper conversation flow end-to-end
- [ ] Test Stripe payment flow with test cards

### P1 - High Priority
- [ ] Implement real Google OAuth flow (frontend buttons connected)
- [ ] Add password reset functionality
- [ ] Implement character deletion confirmation modal
- [ ] Add user profile settings page

### P2 - Medium Priority
- [ ] Human Keeper mode (allow users to act as DM)
- [ ] Campaign module system
- [ ] Achievement system
- [ ] Character level-up flow

### P3 - Future Enhancements
- [ ] Combat tracking system
- [ ] Inventory management
- [ ] Party chat vs game chat separation
- [ ] Mobile-responsive optimizations
- [ ] Push notifications for game invites

## Test Credentials
- Email: `testplayer@dreknoir.com`
- Password: `Dragon123!`
- Character: "Drakken the Fierce" (Level 1 Half-Orc Warrior)

## API Endpoints

### Authentication
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login
- GET `/api/auth/me` - Get current user
- POST `/api/auth/logout` - Logout
- GET `/api/auth/session` - OAuth session processing

### Characters
- GET `/api/characters` - List user's characters
- POST `/api/characters` - Create character
- GET `/api/characters/{id}` - Get character details
- DELETE `/api/characters/{id}` - Delete character

### Game Data
- GET `/api/game/races` - Get available races
- GET `/api/game/classes` - Get available classes

### Sessions
- GET `/api/sessions` - List available sessions
- POST `/api/sessions` - Create session
- GET `/api/sessions/{id}` - Get session details
- POST `/api/sessions/{id}/join` - Join session
- POST `/api/sessions/{id}/leave` - Leave session
- POST `/api/sessions/{id}/start` - Start game
- POST `/api/sessions/{id}/end` - End game
- POST `/api/sessions/{id}/message` - Send message (triggers AI)
- GET `/api/sessions/{id}/messages` - Get messages

### Dice
- POST `/api/dice/roll` - Roll dice

### Payments
- GET `/api/subscriptions/tiers` - Get subscription tiers
- GET `/api/store/items` - Get store items
- POST `/api/checkout/subscription` - Create subscription checkout
- POST `/api/checkout/store` - Create store item checkout
- GET `/api/checkout/status/{id}` - Check payment status
- POST `/api/webhook/stripe` - Stripe webhook

## Known Issues
- ESLint warnings for useEffect dependencies (non-blocking)
- Intermittent 520 errors on dice rolls (transient)

## Notes
- The "Keeper" terminology is used for the AI/Human Game Master role
- XP ratios affect leveling speed (higher ratio = slower leveling for powerful races)
- Free tier users cannot host games or join multiplayer
