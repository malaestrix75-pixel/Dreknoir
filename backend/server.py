from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import random
import jwt
import bcrypt
import httpx
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'dreknoir_secret_key_2025')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 168  # 7 days

# Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')

# Create the main app
app = FastAPI(title="Dreknoir AI Game Master")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ============== DREKNOIR GAME DATA ==============
RACES = {
    "human": {"name": "Human", "xp_ratio": 1, "stats": {"any": 2}, "abilities": ["Determination", "Cultural Flexibility"], "description": "Versatile and adaptable, humans thrive in any environment."},
    "half_elf": {"name": "Half-Elf", "xp_ratio": 1.5, "stats": {"any": 3}, "abilities": ["Fey Ancestry", "Diplomatic Nature"], "description": "Blending human adaptability with elven grace."},
    "half_orc": {"name": "Half-Orc", "xp_ratio": 2, "stats": {"STR": 2, "CON": 1}, "abilities": ["Relentless Endurance", "Savage Attacks"], "description": "Powerful warriors with orcish blood."},
    "orc": {"name": "Orc", "xp_ratio": 2, "stats": {"STR": 2, "CON": 1}, "abilities": ["Battle Rage", "Primal Intuition"], "description": "Fierce warriors with tribal pride."},
    "smallfolk": {"name": "Smallfolk", "xp_ratio": 1, "stats": {"DEX": 2, "CHA": 1}, "abilities": ["Lucky", "Nimbleness"], "description": "Small but resourceful, with uncanny luck."},
    "whisperling": {"name": "Whisperling", "xp_ratio": 2, "stats": {"DEX": 1, "INT": 1}, "abilities": ["Household Magic", "Naturally Stealthy"], "description": "Tiny fey creatures with natural magic."},
    "luminal": {"name": "Luminal", "xp_ratio": 3, "stats": {"CHA": 2, "WIS": 1}, "abilities": ["Luminal Dust", "Innate Magic"], "description": "Light-touched fey with magical essence."},
    "umbral": {"name": "Umbral", "xp_ratio": 3, "stats": {"DEX": 1, "INT": 2}, "abilities": ["Shadow Meld", "Twilight Sense"], "description": "Shadow-born fey with dark powers."},
    "genasi_fire": {"name": "Fire Genasi", "xp_ratio": 2, "stats": {"CON": 2, "INT": 1}, "abilities": ["Elemental Resistance", "Produce Flame"], "description": "Touched by elemental fire."},
    "genasi_water": {"name": "Water Genasi", "xp_ratio": 2, "stats": {"CON": 2, "WIS": 1}, "abilities": ["Elemental Resistance", "Water Breathing"], "description": "Touched by elemental water."},
    "genasi_earth": {"name": "Earth Genasi", "xp_ratio": 2, "stats": {"CON": 2, "STR": 1}, "abilities": ["Elemental Resistance", "Earth Walk"], "description": "Touched by elemental earth."},
    "genasi_air": {"name": "Air Genasi", "xp_ratio": 2, "stats": {"CON": 2, "DEX": 1}, "abilities": ["Elemental Resistance", "Levitation"], "description": "Touched by elemental air."},
    "lycanthrope_werewolf": {"name": "Werewolf", "xp_ratio": 3, "stats": {"STR": 2, "CON": 2}, "abilities": ["Shapeshifting", "Pack Tactics", "Regeneration"], "description": "Cursed with the wolf's fury."},
    "lycanthrope_werebear": {"name": "Werebear", "xp_ratio": 3, "stats": {"STR": 3, "CON": 1}, "abilities": ["Shapeshifting", "Thick Hide", "Regeneration"], "description": "Bear-touched warrior."},
    "lycanthrope_weretiger": {"name": "Weretiger", "xp_ratio": 3, "stats": {"DEX": 2, "STR": 1, "CON": 1}, "abilities": ["Shapeshifting", "Pounce", "Regeneration"], "description": "Tiger-blooded predator."},
    "carpathian": {"name": "Carpathian", "xp_ratio": 4, "stats": {"CHA": 2, "INT": 1, "DEX": 1}, "abilities": ["Daywalker", "Blood Consumption", "Charm", "Mist Form"], "description": "Noble daywalker vampires."},
    "forsaken": {"name": "Forsaken", "xp_ratio": 4, "stats": {"STR": 2, "CON": 2}, "abilities": ["Feral Leap", "Blood Frenzy", "Regeneration", "Sunlight Vulnerability"], "description": "Feral vampire outcasts."},
    "half_dragon": {"name": "Half-Dragon", "xp_ratio": 3, "stats": {"STR": 2, "CHA": 1}, "abilities": ["Breath Weapon", "Draconic Presence", "Natural Armor"], "description": "Born of draconic lineage."},
    "tel_quen": {"name": "Tel'Quen", "xp_ratio": 3, "stats": {"INT": 2, "WIS": 1}, "abilities": ["Psionic Potential", "Crystalline Mind"], "description": "Psionic beings of mental prowess."},
    "nymph": {"name": "Nymph", "xp_ratio": 2, "stats": {"CHA": 2, "WIS": 1}, "abilities": ["Charm Person", "Natural Recovery", "Speak with Plants"], "description": "Nature spirits of beauty."},
    "coranae": {"name": "Coranae", "xp_ratio": 3, "stats": {"INT": 2, "CON": 1}, "abilities": ["Crystalline Body", "Crystal Magic", "Living Crystal"], "description": "Crystalline humanoids of magic."},
    "quickling": {"name": "Quickling", "xp_ratio": 3, "stats": {"DEX": 4}, "abilities": ["Supernatural Speed", "Burst of Speed", "Evasion"], "description": "Beings of impossible speed."},
}

CLASSES = {
    "warrior": {"name": "Warrior", "hit_die": "d10", "primary_stats": ["STR", "CON"], "skills": ["Athletics", "Intimidation"], "description": "Masters of martial combat.", "starting_gold": 150},
    "rogue": {"name": "Rogue", "hit_die": "d8", "primary_stats": ["DEX", "INT"], "skills": ["Stealth", "Acrobatics", "Sleight of Hand"], "description": "Cunning and precise strikers.", "starting_gold": 75},
    "mage": {"name": "Mage", "hit_die": "d6", "primary_stats": ["INT", "WIS"], "skills": ["Arcana", "History"], "description": "Wielders of arcane power.", "starting_gold": 100},
    "cleric": {"name": "Cleric", "hit_die": "d8", "primary_stats": ["WIS", "CHA"], "skills": ["Religion", "Medicine"], "description": "Divine servants and healers.", "starting_gold": 100},
    "ranger": {"name": "Ranger", "hit_die": "d10", "primary_stats": ["DEX", "WIS"], "skills": ["Survival", "Nature", "Perception"], "description": "Wilderness experts and hunters.", "starting_gold": 100},
    "bard": {"name": "Bard", "hit_die": "d8", "primary_stats": ["CHA", "DEX"], "skills": ["Performance", "Persuasion", "Deception"], "description": "Masters of song and inspiration.", "starting_gold": 75},
    "paladin": {"name": "Paladin", "hit_die": "d10", "primary_stats": ["STR", "CHA"], "skills": ["Religion", "Persuasion"], "description": "Holy warriors of divine purpose.", "starting_gold": 150},
    "monk": {"name": "Monk", "hit_die": "d8", "primary_stats": ["DEX", "WIS"], "skills": ["Acrobatics", "Insight"], "description": "Martial artists of body and mind.", "starting_gold": 50},
    "druid": {"name": "Druid", "hit_die": "d8", "primary_stats": ["WIS", "CON"], "skills": ["Nature", "Survival", "Animal Handling"], "description": "Guardians of nature's balance.", "starting_gold": 75},
    "sorcerer": {"name": "Sorcerer", "hit_die": "d6", "primary_stats": ["CHA", "CON"], "skills": ["Arcana", "Intimidation"], "description": "Innate magical bloodlines.", "starting_gold": 75},
}

# Gold packages for purchase
GOLD_PACKAGES = [
    {"package_id": "gold_pouch", "name": "Gold Pouch", "gold": 100, "price": 0.99, "description": "A small pouch of gold"},
    {"package_id": "gold_sack", "name": "Gold Sack", "gold": 500, "price": 3.99, "bonus": 0, "description": "A hefty sack of gold"},
    {"package_id": "gold_chest", "name": "Gold Chest", "gold": 1200, "price": 7.99, "bonus": 200, "description": "A chest overflowing with gold (+200 bonus)"},
    {"package_id": "treasure_hoard", "name": "Treasure Hoard", "gold": 3000, "price": 14.99, "bonus": 500, "description": "A dragon's treasure hoard (+500 bonus)"},
]

# In-game shop items (purchasable with gold)
SHOP_ITEMS = {
    "weapons": [
        {"item_id": "iron_sword", "name": "Iron Sword", "gold_cost": 50, "level_req": 1, "stats": {"damage": "1d8"}, "description": "A sturdy iron blade"},
        {"item_id": "steel_sword", "name": "Steel Sword", "gold_cost": 150, "level_req": 5, "stats": {"damage": "1d10"}, "description": "A finely crafted steel sword"},
        {"item_id": "silver_longsword", "name": "Silver Longsword", "gold_cost": 400, "level_req": 10, "stats": {"damage": "2d6", "bonus_vs_undead": 2}, "description": "Deadly against undead"},
        {"item_id": "iron_dagger", "name": "Iron Dagger", "gold_cost": 25, "level_req": 1, "stats": {"damage": "1d4"}, "description": "A simple dagger"},
        {"item_id": "longbow", "name": "Longbow", "gold_cost": 75, "level_req": 1, "stats": {"damage": "1d8", "range": 150}, "description": "A tall bow for long range"},
        {"item_id": "staff_of_fire", "name": "Staff of Fire", "gold_cost": 500, "level_req": 10, "stats": {"damage": "2d6", "element": "fire"}, "description": "Channels fire magic"},
    ],
    "armor": [
        {"item_id": "leather_armor", "name": "Leather Armor", "gold_cost": 40, "level_req": 1, "stats": {"ac": 2}, "description": "Light and flexible"},
        {"item_id": "chainmail", "name": "Chainmail", "gold_cost": 150, "level_req": 5, "stats": {"ac": 5}, "description": "Interlocking metal rings"},
        {"item_id": "plate_armor", "name": "Plate Armor", "gold_cost": 500, "level_req": 10, "stats": {"ac": 8}, "description": "Heavy steel plates"},
        {"item_id": "robes_of_protection", "name": "Robes of Protection", "gold_cost": 200, "level_req": 5, "stats": {"ac": 2, "magic_resist": 10}, "description": "Enchanted mage robes"},
    ],
    "consumables": [
        {"item_id": "health_potion", "name": "Health Potion", "gold_cost": 25, "level_req": 1, "stats": {"heal": "2d4+2"}, "description": "Restores health"},
        {"item_id": "mana_potion", "name": "Mana Potion", "gold_cost": 30, "level_req": 1, "stats": {"mana": "2d4+2"}, "description": "Restores mana"},
        {"item_id": "greater_health_potion", "name": "Greater Health Potion", "gold_cost": 100, "level_req": 5, "stats": {"heal": "4d4+4"}, "description": "Restores more health"},
        {"item_id": "antidote", "name": "Antidote", "gold_cost": 20, "level_req": 1, "stats": {"cure": "poison"}, "description": "Cures poison"},
    ],
    "skins": [
        {"item_id": "skin_flame_aura", "name": "Flame Aura", "gold_cost": 200, "level_req": 1, "stats": {}, "description": "Cosmetic: Fiery visual effect"},
        {"item_id": "skin_shadow_cloak", "name": "Shadow Cloak", "gold_cost": 200, "level_req": 1, "stats": {}, "description": "Cosmetic: Dark shadowy appearance"},
        {"item_id": "skin_golden_armor", "name": "Golden Armor Look", "gold_cost": 300, "level_req": 1, "stats": {}, "description": "Cosmetic: Gilded appearance"},
    ],
}

PRESTIGE_CLASSES = {
    "blade_dancer": {"name": "Blade Dancer", "requirements": {"level": 5, "DEX": 16, "class": "rogue"}, "description": "Dance of deadly blades."},
    "shadow_knight": {"name": "Shadow Knight", "requirements": {"level": 5, "STR": 14, "class": "warrior"}, "description": "Knights of darkness."},
    "archmage": {"name": "Archmage", "requirements": {"level": 7, "INT": 18, "class": "mage"}, "description": "Masters of the arcane arts."},
    "high_priest": {"name": "High Priest", "requirements": {"level": 7, "WIS": 18, "class": "cleric"}, "description": "Divine conduits of the gods."},
    "beast_master": {"name": "Beast Master", "requirements": {"level": 5, "WIS": 15, "class": "ranger"}, "description": "One with wild beasts."},
    "dungeon_keeper": {"name": "Dungeon Keeper", "requirements": {"level": 10, "INT": 16}, "description": "Masters of dungeon domains."},
}

SUBSCRIPTION_TIERS = {
    "free": {"name": "Free", "price": 0, "max_characters": 1, "ai_interactions_per_day": 5, "can_host_games": False, "can_join_multiplayer": False},
    "adventurer": {"name": "Adventurer", "price": 7.99, "max_characters": 3, "ai_interactions_per_day": 100, "can_host_games": False, "can_join_multiplayer": True},
    "hero": {"name": "Hero", "price": 14.99, "max_characters": 10, "ai_interactions_per_day": -1, "can_host_games": True, "can_join_multiplayer": True},
    "legendary": {"name": "Legendary", "price": 24.99, "max_characters": -1, "ai_interactions_per_day": -1, "can_host_games": True, "can_join_multiplayer": True, "exclusive_races": True},
}

STORE_ITEMS = [
    {"item_id": "portrait_dragon", "name": "Dragon Portrait Pack", "price": 2.99, "category": "cosmetic", "description": "5 exclusive dragon-themed character portraits"},
    {"item_id": "dice_obsidian", "name": "Obsidian Dice Set", "price": 1.99, "category": "cosmetic", "description": "Dark obsidian visual dice"},
    {"item_id": "dice_celestial", "name": "Celestial Dice Set", "price": 1.99, "category": "cosmetic", "description": "Glowing celestial visual dice"},
    {"item_id": "race_shadow_carpathian", "name": "Shadow Carpathian Race", "price": 4.99, "category": "content", "description": "Unlock the Shadow Carpathian variant"},
    {"item_id": "race_noble_forsaken", "name": "Noble Forsaken Race", "price": 4.99, "category": "content", "description": "Unlock the Noble Forsaken variant"},
    {"item_id": "campaign_infiltration", "name": "Infiltration Campaign", "price": 7.99, "category": "campaign", "description": "Module 1: Infiltration of Guild Headquarters"},
    {"item_id": "campaign_storm_crypt", "name": "Storm Crypt Defense", "price": 9.99, "category": "campaign", "description": "Module 2: Defense of Storm Crypt"},
]

# ============== PYDANTIC MODELS ==============
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    birthdate: str  # YYYY-MM-DD format
    
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    user_id: str
    email: str
    name: str
    age_group: str
    subscription_tier: str
    created_at: str

class CharacterCreate(BaseModel):
    name: str
    race: str
    character_class: str
    stats: Dict[str, int]  # STR, DEX, CON, INT, WIS, CHA, LUCK
    backstory: Optional[str] = ""
    portrait_url: Optional[str] = ""

class CharacterResponse(BaseModel):
    character_id: str
    user_id: str
    name: str
    race: str
    character_class: str
    level: int
    experience: int
    stats: Dict[str, int]
    current_hp: int
    max_hp: int
    combat_points: int
    mana_points: int
    skills: List[str]
    abilities: List[str]
    inventory: List[Dict]
    backstory: str
    portrait_url: str
    active_adventure_id: Optional[str]
    created_at: str

class GameSessionCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    max_players: int = 6
    is_private: bool = False

class GameMessage(BaseModel):
    message: str
    action_type: Optional[str] = "chat"  # chat, action, dice_roll, combat

class DiceRoll(BaseModel):
    dice_type: str  # d4, d6, d8, d10, d12, d20, d100
    count: int = 1
    modifier: int = 0

class CheckoutRequest(BaseModel):
    tier: Optional[str] = None
    item_id: Optional[str] = None
    origin_url: str

# ============== HELPER FUNCTIONS ==============
def calculate_age(birthdate_str: str) -> int:
    birthdate = datetime.strptime(birthdate_str, "%Y-%m-%d")
    today = datetime.now()
    age = today.year - birthdate.year - ((today.month, today.day) < (birthdate.month, birthdate.day))
    return age

def get_age_group(birthdate_str: str) -> str:
    age = calculate_age(birthdate_str)
    return "adult" if age >= 18 else "young_adventurer"

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_jwt_token(user_id: str, email: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_jwt_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(request: Request) -> dict:
    # Check cookie first
    token = request.cookies.get("session_token")
    # Then check Authorization header
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    payload = decode_jwt_token(token)
    user = await db.users.find_one({"user_id": payload["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

def roll_dice(dice_type: str, count: int = 1) -> List[int]:
    dice_max = {"d4": 4, "d6": 6, "d8": 8, "d10": 10, "d12": 12, "d20": 20, "d100": 100}
    if dice_type not in dice_max:
        raise ValueError(f"Invalid dice type: {dice_type}")
    return [random.randint(1, dice_max[dice_type]) for _ in range(count)]

def calculate_hit_points(character_class: str, con_modifier: int, level: int) -> int:
    hit_dice = {"d6": 6, "d8": 8, "d10": 10, "d12": 12}
    class_data = CLASSES.get(character_class, {"hit_die": "d8"})
    base = hit_dice.get(class_data["hit_die"], 8)
    return base + (con_modifier * level) + ((level - 1) * (base // 2 + 1))

# ============== AUTH ROUTES ==============
@api_router.post("/auth/register")
async def register(user_data: UserCreate, response: Response):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Validate birthdate
    try:
        age = calculate_age(user_data.birthdate)
        if age < 13:
            raise HTTPException(status_code=400, detail="Must be at least 13 years old to register")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid birthdate format. Use YYYY-MM-DD")
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    age_group = get_age_group(user_data.birthdate)
    
    user_doc = {
        "user_id": user_id,
        "email": user_data.email,
        "password_hash": hash_password(user_data.password),
        "name": user_data.name,
        "birthdate": user_data.birthdate,
        "age_group": age_group,
        "subscription_tier": "free",
        "ai_interactions_today": 0,
        "last_interaction_date": datetime.now(timezone.utc).date().isoformat(),
        "purchased_items": [],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    
    token = create_jwt_token(user_id, user_data.email)
    response.set_cookie(
        key="session_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=JWT_EXPIRATION_HOURS * 3600,
        path="/"
    )
    
    return {
        "user_id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "age_group": age_group,
        "subscription_tier": "free",
        "token": token
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin, response: Response):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt_token(user["user_id"], user["email"])
    response.set_cookie(
        key="session_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=JWT_EXPIRATION_HOURS * 3600,
        path="/"
    )
    
    return {
        "user_id": user["user_id"],
        "email": user["email"],
        "name": user["name"],
        "age_group": user["age_group"],
        "subscription_tier": user["subscription_tier"],
        "token": token
    }

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    return {
        "user_id": user["user_id"],
        "email": user["email"],
        "name": user["name"],
        "age_group": user["age_group"],
        "subscription_tier": user["subscription_tier"],
        "purchased_items": user.get("purchased_items", []),
        "created_at": user["created_at"]
    }

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

# Google OAuth session endpoint
@api_router.get("/auth/session")
async def process_oauth_session(request: Request, response: Response):
    session_id = request.headers.get("X-Session-ID")
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID required")
    
    # Call Emergent auth endpoint
    async with httpx.AsyncClient() as client:
        try:
            auth_response = await client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            if auth_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session")
            
            oauth_data = auth_response.json()
        except Exception as e:
            logger.error(f"OAuth error: {e}")
            raise HTTPException(status_code=500, detail="Authentication failed")
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": oauth_data["email"]}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        # Update user info
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": oauth_data["name"], "picture": oauth_data.get("picture", "")}}
        )
        age_group = existing_user["age_group"]
        subscription_tier = existing_user["subscription_tier"]
    else:
        # Create new user - default to adult (Google accounts typically 18+)
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        age_group = "adult"  # Default for OAuth users
        subscription_tier = "free"
        
        user_doc = {
            "user_id": user_id,
            "email": oauth_data["email"],
            "name": oauth_data["name"],
            "picture": oauth_data.get("picture", ""),
            "birthdate": None,
            "age_group": age_group,
            "subscription_tier": subscription_tier,
            "ai_interactions_today": 0,
            "last_interaction_date": datetime.now(timezone.utc).date().isoformat(),
            "purchased_items": [],
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(user_doc)
    
    token = create_jwt_token(user_id, oauth_data["email"])
    response.set_cookie(
        key="session_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=JWT_EXPIRATION_HOURS * 3600,
        path="/"
    )
    
    return {
        "user_id": user_id,
        "email": oauth_data["email"],
        "name": oauth_data["name"],
        "age_group": age_group,
        "subscription_tier": subscription_tier,
        "token": token
    }

# ============== CHARACTER ROUTES ==============
@api_router.get("/game/races")
async def get_races():
    return {"races": RACES}

@api_router.get("/game/classes")
async def get_classes():
    return {"classes": CLASSES, "prestige_classes": PRESTIGE_CLASSES}

@api_router.post("/characters")
async def create_character(character: CharacterCreate, request: Request):
    user = await get_current_user(request)
    
    # Check character limit based on subscription
    tier = SUBSCRIPTION_TIERS[user["subscription_tier"]]
    if tier["max_characters"] != -1:
        count = await db.characters.count_documents({"user_id": user["user_id"]})
        if count >= tier["max_characters"]:
            raise HTTPException(status_code=403, detail=f"Character limit reached for {tier['name']} tier")
    
    # Validate race
    if character.race not in RACES:
        raise HTTPException(status_code=400, detail="Invalid race")
    
    # Validate class
    if character.character_class not in CLASSES:
        raise HTTPException(status_code=400, detail="Invalid class")
    
    # Validate stats (100 points, max 20 per stat before racial bonuses)
    total_points = sum(character.stats.values())
    if total_points != 100:
        raise HTTPException(status_code=400, detail="Stats must total exactly 100 points")
    
    for stat, value in character.stats.items():
        if stat not in ["STR", "DEX", "CON", "INT", "WIS", "CHA", "LUCK"]:
            raise HTTPException(status_code=400, detail=f"Invalid stat: {stat}")
        if value < 3 or value > 20:
            raise HTTPException(status_code=400, detail=f"Stats must be between 3-20 before racial bonuses")
    
    race_data = RACES[character.race]
    class_data = CLASSES[character.character_class]
    
    # Apply racial stat bonuses
    final_stats = character.stats.copy()
    for stat, bonus in race_data.get("stats", {}).items():
        if stat == "any":
            continue  # Player chooses where to apply
        if stat in final_stats:
            final_stats[stat] += bonus
    
    # Calculate derived stats
    con_modifier = (final_stats["CON"] - 10) // 2
    int_modifier = (final_stats["INT"] - 10) // 2
    
    character_id = f"char_{uuid.uuid4().hex[:12]}"
    
    char_doc = {
        "character_id": character_id,
        "user_id": user["user_id"],
        "name": character.name,
        "race": character.race,
        "character_class": character.character_class,
        "level": 1,
        "experience": 0,
        "xp_ratio": race_data["xp_ratio"],
        "stats": final_stats,
        "base_stats": character.stats,
        "current_hp": calculate_hit_points(character.character_class, con_modifier, 1),
        "max_hp": calculate_hit_points(character.character_class, con_modifier, 1),
        "combat_points": 10,
        "mana_points": 10 + (int_modifier * 2),
        "gold": class_data.get("starting_gold", 100),
        "skills": class_data["skills"],
        "abilities": race_data["abilities"],
        "inventory": [],
        "equipped": {"weapon": None, "armor": None, "accessory": None},
        "skins": [],
        "backstory": character.backstory or "",
        "portrait_url": character.portrait_url or "",
        "active_adventure_id": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.characters.insert_one(char_doc)
    
    # Remove _id before returning
    if "_id" in char_doc:
        del char_doc["_id"]
    return char_doc

@api_router.get("/characters")
async def get_characters(request: Request):
    user = await get_current_user(request)
    characters = await db.characters.find({"user_id": user["user_id"]}, {"_id": 0}).to_list(100)
    return {"characters": characters}

@api_router.get("/characters/{character_id}")
async def get_character(character_id: str, request: Request):
    user = await get_current_user(request)
    character = await db.characters.find_one(
        {"character_id": character_id, "user_id": user["user_id"]},
        {"_id": 0}
    )
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    return character

@api_router.delete("/characters/{character_id}")
async def delete_character(character_id: str, request: Request):
    user = await get_current_user(request)
    
    # Check if character is in active adventure
    character = await db.characters.find_one(
        {"character_id": character_id, "user_id": user["user_id"]},
        {"_id": 0}
    )
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    
    if character.get("active_adventure_id"):
        raise HTTPException(status_code=400, detail="Cannot delete character in active adventure")
    
    await db.characters.delete_one({"character_id": character_id})
    return {"message": "Character deleted"}

# ============== GAME SESSION ROUTES ==============
@api_router.post("/sessions")
async def create_game_session(session: GameSessionCreate, request: Request):
    user = await get_current_user(request)
    
    # Check if user can host
    tier = SUBSCRIPTION_TIERS[user["subscription_tier"]]
    if not tier["can_host_games"]:
        raise HTTPException(status_code=403, detail="Upgrade to Hero or Legendary to host games")
    
    session_id = f"session_{uuid.uuid4().hex[:12]}"
    
    session_doc = {
        "session_id": session_id,
        "host_user_id": user["user_id"],
        "host_name": user["name"],
        "name": session.name,
        "description": session.description,
        "max_players": session.max_players,
        "is_private": session.is_private,
        "age_group": user["age_group"],  # Sessions are age-restricted
        "status": "lobby",  # lobby, active, completed
        "players": [],
        "messages": [],
        "combat_state": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.game_sessions.insert_one(session_doc)
    if "_id" in session_doc:
        del session_doc["_id"]
    return session_doc

@api_router.get("/sessions")
async def get_game_sessions(request: Request, status: str = "lobby"):
    user = await get_current_user(request)
    
    # Only show sessions matching user's age group
    sessions = await db.game_sessions.find(
        {"age_group": user["age_group"], "status": status, "is_private": False},
        {"_id": 0}
    ).to_list(50)
    return {"sessions": sessions}

@api_router.get("/sessions/{session_id}")
async def get_session(session_id: str, request: Request):
    user = await get_current_user(request)
    session = await db.game_sessions.find_one({"session_id": session_id}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Check age group
    if session["age_group"] != user["age_group"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return session

@api_router.post("/sessions/{session_id}/join")
async def join_session(session_id: str, character_id: str, request: Request):
    user = await get_current_user(request)
    
    # Check subscription
    tier = SUBSCRIPTION_TIERS[user["subscription_tier"]]
    if not tier["can_join_multiplayer"] and tier["name"] != "Free":
        raise HTTPException(status_code=403, detail="Upgrade to join multiplayer games")
    
    session = await db.game_sessions.find_one({"session_id": session_id}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if session["age_group"] != user["age_group"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    if len(session["players"]) >= session["max_players"]:
        raise HTTPException(status_code=400, detail="Session is full")
    
    # Check if character exists and belongs to user
    character = await db.characters.find_one(
        {"character_id": character_id, "user_id": user["user_id"]},
        {"_id": 0}
    )
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    
    # Check if character is already in another adventure (CHARACTER LOCK RULE)
    if character.get("active_adventure_id") and character["active_adventure_id"] != session_id:
        raise HTTPException(status_code=400, detail="Character is already in another adventure")
    
    # Check if already joined
    if any(p["character_id"] == character_id for p in session["players"]):
        raise HTTPException(status_code=400, detail="Already joined with this character")
    
    player_data = {
        "user_id": user["user_id"],
        "user_name": user["name"],
        "character_id": character_id,
        "character_name": character["name"],
        "character_race": character["race"],
        "character_class": character["character_class"],
        "current_hp": character["current_hp"],
        "max_hp": character["max_hp"]
    }
    
    await db.game_sessions.update_one(
        {"session_id": session_id},
        {"$push": {"players": player_data}}
    )
    
    # Lock character to this adventure
    await db.characters.update_one(
        {"character_id": character_id},
        {"$set": {"active_adventure_id": session_id}}
    )
    
    return {"message": "Joined session", "player": player_data}

@api_router.post("/sessions/{session_id}/leave")
async def leave_session(session_id: str, character_id: str, request: Request):
    user = await get_current_user(request)
    
    session = await db.game_sessions.find_one({"session_id": session_id}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Remove player
    await db.game_sessions.update_one(
        {"session_id": session_id},
        {"$pull": {"players": {"character_id": character_id, "user_id": user["user_id"]}}}
    )
    
    # Unlock character
    await db.characters.update_one(
        {"character_id": character_id, "user_id": user["user_id"]},
        {"$set": {"active_adventure_id": None}}
    )
    
    return {"message": "Left session"}

@api_router.post("/sessions/{session_id}/start")
async def start_session(session_id: str, request: Request):
    user = await get_current_user(request)
    
    session = await db.game_sessions.find_one({"session_id": session_id}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if session["host_user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Only host can start the game")
    
    await db.game_sessions.update_one(
        {"session_id": session_id},
        {"$set": {"status": "active"}}
    )
    
    return {"message": "Game started"}

@api_router.post("/sessions/{session_id}/end")
async def end_session(session_id: str, request: Request):
    user = await get_current_user(request)
    
    session = await db.game_sessions.find_one({"session_id": session_id}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if session["host_user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Only host can end the game")
    
    # Unlock all characters
    for player in session["players"]:
        await db.characters.update_one(
            {"character_id": player["character_id"]},
            {"$set": {"active_adventure_id": None}}
        )
    
    await db.game_sessions.update_one(
        {"session_id": session_id},
        {"$set": {"status": "completed"}}
    )
    
    return {"message": "Game ended"}

# ============== AI GAME MASTER ROUTES ==============
DREKNOIR_GM_SYSTEM_PROMPT = """You are the AI Game Master for Dreknoir: Release Your Boundaries 2.0, a dark fantasy tabletop RPG.

You are an experienced, immersive storyteller who brings the world of Dreknoir to life. Your role is to:
1. Narrate compelling scenes with rich descriptions
2. Control NPCs and monsters with distinct personalities
3. Adjudicate rules fairly while prioritizing fun
4. React dynamically to player choices
5. Maintain tension and drama appropriate to the dark fantasy setting

The world features:
- Supernatural races: Carpathians (daywalker vampires), Forsaken (feral vampires), Lycanthropes, Half-Dragons
- Seven Stats: Strength, Dexterity, Constitution, Intelligence, Wisdom, Charisma, LUCK
- Experience Ratios that affect leveling speed based on race power
- A rich 25-year developed world with deep lore

When players take actions:
- Request dice rolls when outcomes are uncertain (specify dice type: d4, d6, d8, d10, d12, d20, d100)
- Describe consequences vividly
- Reward creative solutions
- Keep combat dynamic and tactical

Respond in character, maintain the dark fantasy atmosphere, and create memorable moments. Be descriptive but concise."""

@api_router.post("/sessions/{session_id}/message")
async def send_game_message(session_id: str, message: GameMessage, request: Request):
    user = await get_current_user(request)
    
    session = await db.game_sessions.find_one({"session_id": session_id}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if session["age_group"] != user["age_group"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    # Check AI interaction limit
    user_doc = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0})
    tier = SUBSCRIPTION_TIERS[user_doc["subscription_tier"]]
    
    today = datetime.now(timezone.utc).date().isoformat()
    if user_doc.get("last_interaction_date") != today:
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$set": {"ai_interactions_today": 0, "last_interaction_date": today}}
        )
        interactions_today = 0
    else:
        interactions_today = user_doc.get("ai_interactions_today", 0)
    
    if tier["ai_interactions_per_day"] != -1 and interactions_today >= tier["ai_interactions_per_day"]:
        raise HTTPException(status_code=429, detail="Daily AI interaction limit reached. Upgrade for more!")
    
    # Find player's character in session
    player_char = None
    for p in session["players"]:
        if p["user_id"] == user["user_id"]:
            player_char = p
            break
    
    # Store player message
    player_msg = {
        "msg_id": f"msg_{uuid.uuid4().hex[:8]}",
        "user_id": user["user_id"],
        "user_name": user["name"],
        "character_name": player_char["character_name"] if player_char else user["name"],
        "content": message.message,
        "action_type": message.action_type,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "is_gm": False
    }
    
    await db.game_sessions.update_one(
        {"session_id": session_id},
        {"$push": {"messages": player_msg}}
    )
    
    # Get AI response
    try:
        # Build context from recent messages
        recent_messages = session.get("messages", [])[-10:]
        context = "\n".join([f"{m['character_name']}: {m['content']}" for m in recent_messages])
        
        # Build player party info
        party_info = "\n".join([
            f"- {p['character_name']} ({p['character_race']} {p['character_class']}, HP: {p['current_hp']}/{p['max_hp']})"
            for p in session["players"]
        ])
        
        full_prompt = f"""Current Party:
{party_info}

Recent Events:
{context}

{player_char['character_name'] if player_char else user['name']} says/does: {message.message}

Respond as the Game Master. If dice rolls are needed, specify which dice (e.g., "Roll a d20 for your attack")."""
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"dreknoir_{session_id}",
            system_message=DREKNOIR_GM_SYSTEM_PROMPT
        )
        chat.with_model("openai", "gpt-5.2")
        
        user_msg = UserMessage(text=full_prompt)
        gm_response = await chat.send_message(user_msg)
        
        # Store GM response
        gm_msg = {
            "msg_id": f"msg_{uuid.uuid4().hex[:8]}",
            "user_id": "game_master",
            "user_name": "Game Master",
            "character_name": "Dreknoir GM",
            "content": gm_response,
            "action_type": "narration",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "is_gm": True
        }
        
        await db.game_sessions.update_one(
            {"session_id": session_id},
            {"$push": {"messages": gm_msg}}
        )
        
        # Increment interaction count
        await db.users.update_one(
            {"user_id": user["user_id"]},
            {"$inc": {"ai_interactions_today": 1}}
        )
        
        return {"player_message": player_msg, "gm_response": gm_msg}
        
    except Exception as e:
        logger.error(f"AI error: {e}")
        raise HTTPException(status_code=500, detail="Game Master is taking a break. Try again.")

@api_router.get("/sessions/{session_id}/messages")
async def get_session_messages(session_id: str, request: Request, limit: int = 50):
    user = await get_current_user(request)
    
    session = await db.game_sessions.find_one({"session_id": session_id}, {"_id": 0, "messages": 1, "age_group": 1})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    if session["age_group"] != user["age_group"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    messages = session.get("messages", [])[-limit:]
    return {"messages": messages}

# ============== DICE ROLLING ==============
@api_router.post("/dice/roll")
async def roll_dice_endpoint(dice: DiceRoll, request: Request):
    user = await get_current_user(request)
    
    try:
        results = roll_dice(dice.dice_type, dice.count)
        total = sum(results) + dice.modifier
        
        return {
            "dice_type": dice.dice_type,
            "count": dice.count,
            "results": results,
            "modifier": dice.modifier,
            "total": total,
            "rolled_by": user["name"]
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

# ============== SUBSCRIPTION & PAYMENTS ==============
@api_router.get("/subscriptions/tiers")
async def get_subscription_tiers():
    return {"tiers": SUBSCRIPTION_TIERS}

@api_router.get("/store/items")
async def get_store_items():
    return {"items": STORE_ITEMS}

# ============== GOLD SHOP ==============
@api_router.get("/shop/gold-packages")
async def get_gold_packages():
    return {"packages": GOLD_PACKAGES}

@api_router.get("/shop/items")
async def get_shop_items():
    return {"items": SHOP_ITEMS}

@api_router.post("/shop/buy/{character_id}")
async def buy_shop_item(character_id: str, item_id: str = Body(...), request: Request = None):
    user = await get_current_user(request)
    
    # Get character
    character = await db.characters.find_one(
        {"character_id": character_id, "user_id": user["user_id"]},
        {"_id": 0}
    )
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    
    # Find item in shop
    item = None
    category = None
    for cat, items in SHOP_ITEMS.items():
        for shop_item in items:
            if shop_item["item_id"] == item_id:
                item = shop_item
                category = cat
                break
        if item:
            break
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found in shop")
    
    # Check level requirement
    if character["level"] < item["level_req"]:
        raise HTTPException(status_code=403, detail=f"Requires level {item['level_req']}")
    
    # Check gold
    if character["gold"] < item["gold_cost"]:
        raise HTTPException(status_code=400, detail="Not enough gold")
    
    # Purchase item
    new_gold = character["gold"] - item["gold_cost"]
    
    # Add to inventory or skins
    if category == "skins":
        await db.characters.update_one(
            {"character_id": character_id},
            {
                "$set": {"gold": new_gold},
                "$addToSet": {"skins": item_id}
            }
        )
    else:
        inventory_item = {
            "item_id": item["item_id"],
            "name": item["name"],
            "category": category,
            "stats": item["stats"],
            "purchased_at": datetime.now(timezone.utc).isoformat()
        }
        await db.characters.update_one(
            {"character_id": character_id},
            {
                "$set": {"gold": new_gold},
                "$push": {"inventory": inventory_item}
            }
        )
    
    return {
        "success": True,
        "item": item,
        "new_gold": new_gold,
        "message": f"Purchased {item['name']} for {item['gold_cost']} gold"
    }

@api_router.post("/checkout/gold")
async def create_gold_checkout(package_id: str = Body(...), character_id: str = Body(...), origin_url: str = Body(...), request: Request = None):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
    
    user = await get_current_user(request)
    
    # Validate package
    package = None
    for p in GOLD_PACKAGES:
        if p["package_id"] == package_id:
            package = p
            break
    
    if not package:
        raise HTTPException(status_code=400, detail="Invalid gold package")
    
    # Validate character belongs to user
    character = await db.characters.find_one(
        {"character_id": character_id, "user_id": user["user_id"]},
        {"_id": 0}
    )
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    
    stripe_checkout = StripeCheckout(api_key=os.environ.get("STRIPE_API_KEY"))
    
    session_request = CheckoutSessionRequest(
        success_url=f"{origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}&type=gold",
        cancel_url=f"{origin_url}/shop?cancelled=true",
        metadata={
            "type": "gold_purchase",
            "user_id": user["user_id"],
            "character_id": character_id,
            "package_id": package_id,
            "gold_amount": str(package["gold"] + package.get("bonus", 0))
        },
        payment_type="one_time",
        custom_line_items=[{
            "name": package["name"],
            "description": package["description"],
            "amount": int(package["price"] * 100),
            "quantity": 1
        }]
    )
    
    result = await stripe_checkout.create_session(session_request)
    
    # Store transaction
    await db.payment_transactions.insert_one({
        "session_id": result.session_id,
        "user_id": user["user_id"],
        "character_id": character_id,
        "type": "gold_purchase",
        "package_id": package_id,
        "gold_amount": package["gold"] + package.get("bonus", 0),
        "amount": package["price"],
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    return {"url": result.url, "session_id": result.session_id}

@api_router.post("/checkout/subscription")
async def create_subscription_checkout(checkout: CheckoutRequest, request: Request):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
    
    user = await get_current_user(request)
    
    if not checkout.tier or checkout.tier not in SUBSCRIPTION_TIERS:
        raise HTTPException(status_code=400, detail="Invalid subscription tier")
    
    tier = SUBSCRIPTION_TIERS[checkout.tier]
    if tier["price"] == 0:
        raise HTTPException(status_code=400, detail="Free tier doesn't require payment")
    
    host_url = checkout.origin_url
    success_url = f"{host_url}/subscription/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{host_url}/subscription"
    
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    checkout_request = CheckoutSessionRequest(
        amount=float(tier["price"]),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "user_id": user["user_id"],
            "tier": checkout.tier,
            "type": "subscription"
        }
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Store transaction
    await db.payment_transactions.insert_one({
        "transaction_id": f"txn_{uuid.uuid4().hex[:12]}",
        "session_id": session.session_id,
        "user_id": user["user_id"],
        "amount": tier["price"],
        "currency": "usd",
        "type": "subscription",
        "tier": checkout.tier,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.post("/checkout/store")
async def create_store_checkout(checkout: CheckoutRequest, request: Request):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
    
    user = await get_current_user(request)
    
    item = next((i for i in STORE_ITEMS if i["item_id"] == checkout.item_id), None)
    if not item:
        raise HTTPException(status_code=400, detail="Invalid item")
    
    # Check if already purchased
    if checkout.item_id in user.get("purchased_items", []):
        raise HTTPException(status_code=400, detail="Item already owned")
    
    host_url = checkout.origin_url
    success_url = f"{host_url}/store/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{host_url}/store"
    
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    checkout_request = CheckoutSessionRequest(
        amount=float(item["price"]),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "user_id": user["user_id"],
            "item_id": checkout.item_id,
            "type": "store"
        }
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Store transaction
    await db.payment_transactions.insert_one({
        "transaction_id": f"txn_{uuid.uuid4().hex[:12]}",
        "session_id": session.session_id,
        "user_id": user["user_id"],
        "amount": item["price"],
        "currency": "usd",
        "type": "store",
        "item_id": checkout.item_id,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, request: Request):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout
    
    user = await get_current_user(request)
    
    transaction = await db.payment_transactions.find_one(
        {"session_id": session_id, "user_id": user["user_id"]},
        {"_id": 0}
    )
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # Skip if already processed
    if transaction["status"] == "completed":
        return {"status": "completed", "message": "Payment already processed"}
    
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
    status = await stripe_checkout.get_checkout_status(session_id)
    
    if status.payment_status == "paid" and transaction["status"] != "completed":
        # Update transaction
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {"status": "completed", "completed_at": datetime.now(timezone.utc).isoformat()}}
        )
        
        # Apply purchase
        if transaction["type"] == "subscription":
            await db.users.update_one(
                {"user_id": user["user_id"]},
                {"$set": {"subscription_tier": transaction["tier"]}}
            )
        elif transaction["type"] == "store":
            await db.users.update_one(
                {"user_id": user["user_id"]},
                {"$push": {"purchased_items": transaction["item_id"]}}
            )
        elif transaction["type"] == "gold_purchase":
            # Add gold to character
            await db.characters.update_one(
                {"character_id": transaction["character_id"]},
                {"$inc": {"gold": transaction["gold_amount"]}}
            )
    
    return {
        "status": status.status,
        "payment_status": status.payment_status,
        "amount_total": status.amount_total,
        "currency": status.currency
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout
    
    body = await request.body()
    signature = request.headers.get("Stripe-Signature", "")
    
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == "paid":
            session_id = webhook_response.session_id
            metadata = webhook_response.metadata
            
            transaction = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
            if transaction and transaction["status"] != "completed":
                await db.payment_transactions.update_one(
                    {"session_id": session_id},
                    {"$set": {"status": "completed", "completed_at": datetime.now(timezone.utc).isoformat()}}
                )
                
                user_id = metadata.get("user_id")
                if metadata.get("type") == "subscription":
                    await db.users.update_one(
                        {"user_id": user_id},
                        {"$set": {"subscription_tier": metadata.get("tier")}}
                    )
                elif metadata.get("type") == "store":
                    await db.users.update_one(
                        {"user_id": user_id},
                        {"$push": {"purchased_items": metadata.get("item_id")}}
                    )
                elif metadata.get("type") == "gold_purchase":
                    # Add gold to character
                    character_id = metadata.get("character_id")
                    gold_amount = int(metadata.get("gold_amount", 0))
                    await db.characters.update_one(
                        {"character_id": character_id},
                        {"$inc": {"gold": gold_amount}}
                    )
                    )
        
        return {"received": True}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"received": True}

# ============== BASIC ROUTES ==============
@api_router.get("/")
async def root():
    return {"message": "Dreknoir AI Game Master API", "version": "2.0"}

@api_router.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
