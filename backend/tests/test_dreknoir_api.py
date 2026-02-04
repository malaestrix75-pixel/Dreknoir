"""
Dreknoir API Backend Tests
Tests for: Auth, Characters, Game Sessions, Dice Rolling, Subscriptions, Store
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
TEST_EMAIL = f"test_{uuid.uuid4().hex[:8]}@dreknoir.com"
TEST_PASSWORD = "Dragon123!"
TEST_NAME = "Test Adventurer"
TEST_BIRTHDATE = "1995-05-15"

# Shared state
auth_token = None
user_id = None
character_id = None


class TestHealthAndBasics:
    """Basic API health checks"""
    
    def test_health_endpoint(self):
        """Test health endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        print(f"SUCCESS: Health check passed - {data}")
    
    def test_root_endpoint(self):
        """Test root API endpoint"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "Dreknoir" in data.get("message", "")
        print(f"SUCCESS: Root endpoint - {data}")


class TestGameData:
    """Test game data endpoints (races, classes)"""
    
    def test_get_races(self):
        """Test races endpoint returns all races"""
        response = requests.get(f"{BASE_URL}/api/game/races")
        assert response.status_code == 200
        data = response.json()
        assert "races" in data
        races = data["races"]
        
        # Check for key races
        assert "human" in races
        assert "half_orc" in races
        assert "carpathian" in races
        
        # Verify Half-Orc has correct racial bonuses
        half_orc = races["half_orc"]
        assert half_orc["stats"]["STR"] == 2
        assert half_orc["stats"]["CON"] == 1
        print(f"SUCCESS: Found {len(races)} races with correct Half-Orc bonuses")
    
    def test_get_classes(self):
        """Test classes endpoint returns all classes"""
        response = requests.get(f"{BASE_URL}/api/game/classes")
        assert response.status_code == 200
        data = response.json()
        assert "classes" in data
        assert "prestige_classes" in data
        
        classes = data["classes"]
        assert "warrior" in classes
        assert "mage" in classes
        assert "rogue" in classes
        print(f"SUCCESS: Found {len(classes)} classes and {len(data['prestige_classes'])} prestige classes")


class TestAuthentication:
    """Test authentication flows"""
    
    def test_register_user(self):
        """Test user registration with age verification"""
        global auth_token, user_id
        
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD,
            "name": TEST_NAME,
            "birthdate": TEST_BIRTHDATE
        })
        
        assert response.status_code == 200
        data = response.json()
        
        assert "user_id" in data
        assert "token" in data
        assert data["email"] == TEST_EMAIL
        assert data["name"] == TEST_NAME
        assert data["subscription_tier"] == "free"
        assert data["age_group"] == "adult"  # 1995 birthdate = adult
        
        auth_token = data["token"]
        user_id = data["user_id"]
        print(f"SUCCESS: Registered user {user_id} with age_group={data['age_group']}")
    
    def test_register_underage_fails(self):
        """Test that users under 13 cannot register"""
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": f"underage_{uuid.uuid4().hex[:8]}@test.com",
            "password": "Test123!",
            "name": "Young User",
            "birthdate": "2020-01-01"  # Too young
        })
        
        assert response.status_code == 400
        assert "13 years old" in response.json().get("detail", "")
        print("SUCCESS: Underage registration correctly rejected")
    
    def test_register_duplicate_email_fails(self):
        """Test duplicate email registration fails"""
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD,
            "name": "Duplicate User",
            "birthdate": TEST_BIRTHDATE
        })
        
        assert response.status_code == 400
        assert "already registered" in response.json().get("detail", "")
        print("SUCCESS: Duplicate email correctly rejected")
    
    def test_login_success(self):
        """Test login with valid credentials"""
        global auth_token
        
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD
        })
        
        assert response.status_code == 200
        data = response.json()
        
        assert "token" in data
        assert data["email"] == TEST_EMAIL
        auth_token = data["token"]
        print(f"SUCCESS: Login successful, token received")
    
    def test_login_invalid_credentials(self):
        """Test login with wrong password fails"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL,
            "password": "WrongPassword123!"
        })
        
        assert response.status_code == 401
        print("SUCCESS: Invalid credentials correctly rejected")
    
    def test_get_me_authenticated(self):
        """Test /auth/me returns user data"""
        response = requests.get(
            f"{BASE_URL}/api/auth/me",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == TEST_EMAIL
        assert data["subscription_tier"] == "free"
        print(f"SUCCESS: /auth/me returned user data")
    
    def test_get_me_unauthenticated(self):
        """Test /auth/me without token fails"""
        response = requests.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 401
        print("SUCCESS: Unauthenticated request correctly rejected")


class TestCharacterCreation:
    """Test character creation wizard"""
    
    def test_create_character_valid(self):
        """Test creating a character with valid stats (100 points total)"""
        global character_id
        
        # Stats must total exactly 100
        stats = {
            "STR": 16,  # Half-Orc will get +2
            "DEX": 14,
            "CON": 15,  # Half-Orc will get +1
            "INT": 12,
            "WIS": 14,
            "CHA": 14,
            "LUCK": 15
        }
        assert sum(stats.values()) == 100, "Stats must total 100"
        
        response = requests.post(
            f"{BASE_URL}/api/characters",
            json={
                "name": "TEST_Grimjaw",
                "race": "half_orc",
                "character_class": "warrior",
                "stats": stats,
                "backstory": "A fierce warrior from the northern wastes."
            },
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        
        assert "character_id" in data
        assert data["name"] == "TEST_Grimjaw"
        assert data["race"] == "half_orc"
        assert data["character_class"] == "warrior"
        assert data["level"] == 1
        
        # Verify racial bonuses applied
        assert data["stats"]["STR"] == 18  # 16 + 2 racial
        assert data["stats"]["CON"] == 16  # 15 + 1 racial
        
        character_id = data["character_id"]
        print(f"SUCCESS: Created character {character_id} with racial bonuses applied")
    
    def test_create_character_invalid_stats_total(self):
        """Test that stats not totaling 100 fails"""
        stats = {
            "STR": 20, "DEX": 20, "CON": 20,
            "INT": 20, "WIS": 20, "CHA": 20, "LUCK": 20
        }  # Total = 140
        
        response = requests.post(
            f"{BASE_URL}/api/characters",
            json={
                "name": "Invalid Character",
                "race": "human",
                "character_class": "warrior",
                "stats": stats
            },
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 400
        assert "100 points" in response.json().get("detail", "")
        print("SUCCESS: Invalid stats total correctly rejected")
    
    def test_create_character_invalid_race(self):
        """Test invalid race fails"""
        response = requests.post(
            f"{BASE_URL}/api/characters",
            json={
                "name": "Bad Race",
                "race": "invalid_race",
                "character_class": "warrior",
                "stats": {"STR": 14, "DEX": 14, "CON": 14, "INT": 14, "WIS": 15, "CHA": 15, "LUCK": 14}
            },
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 400
        print("SUCCESS: Invalid race correctly rejected")
    
    def test_get_characters(self):
        """Test getting user's characters"""
        response = requests.get(
            f"{BASE_URL}/api/characters",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "characters" in data
        assert len(data["characters"]) >= 1
        print(f"SUCCESS: Retrieved {len(data['characters'])} characters")
    
    def test_get_character_by_id(self):
        """Test getting specific character"""
        response = requests.get(
            f"{BASE_URL}/api/characters/{character_id}",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["character_id"] == character_id
        assert data["name"] == "TEST_Grimjaw"
        
        # Verify character sheet data
        assert "current_hp" in data
        assert "max_hp" in data
        assert "abilities" in data
        assert "skills" in data
        print(f"SUCCESS: Character sheet data retrieved - HP: {data['current_hp']}/{data['max_hp']}")


class TestDiceRolling:
    """Test dice rolling API"""
    
    def test_roll_d4(self):
        """Test d4 dice roll"""
        response = requests.post(
            f"{BASE_URL}/api/dice/roll",
            json={"dice_type": "d4", "count": 1, "modifier": 0},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["dice_type"] == "d4"
        assert 1 <= data["results"][0] <= 4
        print(f"SUCCESS: d4 roll = {data['results'][0]}")
    
    def test_roll_d6(self):
        """Test d6 dice roll"""
        response = requests.post(
            f"{BASE_URL}/api/dice/roll",
            json={"dice_type": "d6", "count": 2, "modifier": 3},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["dice_type"] == "d6"
        assert len(data["results"]) == 2
        assert data["modifier"] == 3
        for r in data["results"]:
            assert 1 <= r <= 6
        print(f"SUCCESS: 2d6+3 roll = {data['results']} + 3 = {data['total']}")
    
    def test_roll_d8(self):
        """Test d8 dice roll"""
        response = requests.post(
            f"{BASE_URL}/api/dice/roll",
            json={"dice_type": "d8", "count": 1, "modifier": 0},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert 1 <= data["results"][0] <= 8
        print(f"SUCCESS: d8 roll = {data['results'][0]}")
    
    def test_roll_d10(self):
        """Test d10 dice roll"""
        response = requests.post(
            f"{BASE_URL}/api/dice/roll",
            json={"dice_type": "d10", "count": 1, "modifier": 0},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert 1 <= data["results"][0] <= 10
        print(f"SUCCESS: d10 roll = {data['results'][0]}")
    
    def test_roll_d12(self):
        """Test d12 dice roll"""
        response = requests.post(
            f"{BASE_URL}/api/dice/roll",
            json={"dice_type": "d12", "count": 1, "modifier": 0},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert 1 <= data["results"][0] <= 12
        print(f"SUCCESS: d12 roll = {data['results'][0]}")
    
    def test_roll_d20(self):
        """Test d20 dice roll"""
        response = requests.post(
            f"{BASE_URL}/api/dice/roll",
            json={"dice_type": "d20", "count": 1, "modifier": 5},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert 1 <= data["results"][0] <= 20
        print(f"SUCCESS: d20+5 roll = {data['results'][0]} + 5 = {data['total']}")
    
    def test_roll_d100(self):
        """Test d100 dice roll"""
        response = requests.post(
            f"{BASE_URL}/api/dice/roll",
            json={"dice_type": "d100", "count": 1, "modifier": 0},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert 1 <= data["results"][0] <= 100
        print(f"SUCCESS: d100 roll = {data['results'][0]}")
    
    def test_roll_invalid_dice(self):
        """Test invalid dice type fails"""
        response = requests.post(
            f"{BASE_URL}/api/dice/roll",
            json={"dice_type": "d7", "count": 1, "modifier": 0},
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 400
        print("SUCCESS: Invalid dice type correctly rejected")


class TestSubscriptions:
    """Test subscription tiers endpoint"""
    
    def test_get_subscription_tiers(self):
        """Test getting all subscription tiers"""
        response = requests.get(f"{BASE_URL}/api/subscriptions/tiers")
        
        assert response.status_code == 200
        data = response.json()
        assert "tiers" in data
        
        tiers = data["tiers"]
        
        # Verify all 4 tiers exist
        assert "free" in tiers
        assert "adventurer" in tiers
        assert "hero" in tiers
        assert "legendary" in tiers
        
        # Verify pricing
        assert tiers["free"]["price"] == 0
        assert tiers["adventurer"]["price"] == 7.99
        assert tiers["hero"]["price"] == 14.99
        assert tiers["legendary"]["price"] == 24.99
        
        print(f"SUCCESS: All 4 subscription tiers with correct pricing")


class TestStore:
    """Test store items endpoint"""
    
    def test_get_store_items(self):
        """Test getting store items"""
        response = requests.get(f"{BASE_URL}/api/store/items")
        
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        
        items = data["items"]
        assert len(items) > 0
        
        # Verify item structure
        for item in items:
            assert "item_id" in item
            assert "name" in item
            assert "price" in item
            assert "category" in item
        
        # Check categories
        categories = set(item["category"] for item in items)
        assert "cosmetic" in categories
        assert "content" in categories
        assert "campaign" in categories
        
        print(f"SUCCESS: Found {len(items)} store items in categories: {categories}")


class TestGameSessions:
    """Test game session endpoints"""
    
    def test_get_sessions_empty(self):
        """Test getting sessions (may be empty)"""
        response = requests.get(
            f"{BASE_URL}/api/sessions",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200
        data = response.json()
        assert "sessions" in data
        print(f"SUCCESS: Sessions endpoint returned {len(data['sessions'])} sessions")
    
    def test_create_session_free_tier_fails(self):
        """Test that free tier cannot host games"""
        response = requests.post(
            f"{BASE_URL}/api/sessions",
            json={
                "name": "Test Adventure",
                "description": "A test game",
                "max_players": 4
            },
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        # Free tier should not be able to host
        assert response.status_code == 403
        assert "Upgrade" in response.json().get("detail", "")
        print("SUCCESS: Free tier correctly blocked from hosting")


class TestCleanup:
    """Cleanup test data"""
    
    def test_delete_character(self):
        """Delete test character"""
        if character_id:
            response = requests.delete(
                f"{BASE_URL}/api/characters/{character_id}",
                headers={"Authorization": f"Bearer {auth_token}"}
            )
            assert response.status_code == 200
            print(f"SUCCESS: Deleted test character {character_id}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
