import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { 
  Flame, Plus, Sword, Users, Crown, LogOut, 
  Scroll, Shield, Sparkles, ChevronRight, Settings,
  ShoppingBag, Dice6, Coins
} from "lucide-react";

const Dashboard = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [diceModalOpen, setDiceModalOpen] = useState(false);
  const [diceType, setDiceType] = useState("d20");
  const [diceCount, setDiceCount] = useState(1);
  const [diceModifier, setDiceModifier] = useState(0);
  const [rollResult, setRollResult] = useState(null);
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    fetchCharacters();
  }, []);

  const fetchCharacters = async () => {
    try {
      const response = await axios.get(`${API}/characters`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCharacters(response.data.characters);
    } catch (error) {
      console.error("Error fetching characters:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleRollDice = async () => {
    setRolling(true);
    try {
      const response = await axios.post(
        `${API}/dice/roll`,
        { dice_type: diceType, count: diceCount, modifier: diceModifier },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRollResult(response.data);
    } catch (error) {
      console.error("Error rolling dice:", error);
    } finally {
      setRolling(false);
    }
  };

  const tierColors = {
    free: "text-gray-400",
    adventurer: "text-green-400",
    hero: "text-blue-400",
    legendary: "text-yellow-400",
  };

  const tierIcons = {
    free: Shield,
    adventurer: Sword,
    hero: Crown,
    legendary: Sparkles,
  };

  const TierIcon = tierIcons[user?.subscription_tier] || Shield;

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="dashboard">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-3" data-testid="dashboard-logo">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <span className="font-cinzel text-xl font-bold tracking-wide text-white">DREKNOIR</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link to="/lobby">
              <Button variant="ghost" className="text-white/70 hover:text-white" data-testid="nav-lobby">
                <Users className="w-4 h-4 mr-2" />
                Game Lobby
              </Button>
            </Link>
            <Link to="/store">
              <Button variant="ghost" className="text-white/70 hover:text-white" data-testid="nav-store">
                <ShoppingBag className="w-4 h-4 mr-2" />
                Store
              </Button>
            </Link>
            <Link to="/subscription">
              <Button variant="ghost" className="text-white/70 hover:text-white" data-testid="nav-subscription">
                <TierIcon className={`w-4 h-4 mr-2 ${tierColors[user?.subscription_tier]}`} />
                {user?.subscription_tier?.charAt(0).toUpperCase() + user?.subscription_tier?.slice(1)}
              </Button>
            </Link>
            <Button variant="ghost" className="text-white/70 hover:text-white" onClick={handleLogout} data-testid="logout-btn">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-24 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-12">
            <h1 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-2">
              Welcome, {user?.name}
            </h1>
            <p className="text-white/60">
              {user?.age_group === "adult" ? "Adult Realm" : "Young Adventurer"} • {characters.length} Character{characters.length !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            <Link to="/characters/create">
              <Card className="bg-gradient-to-br from-red-900/20 to-red-900/5 border-red-500/20 card-hover h-full" data-testid="create-character-card">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-red-500/20 flex items-center justify-center">
                    <Plus className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <h3 className="font-cinzel text-lg font-bold text-white">New Character</h3>
                    <p className="text-white/50 text-sm">Create a hero</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link to="/lobby">
              <Card className="bg-gradient-to-br from-blue-900/20 to-blue-900/5 border-blue-500/20 card-hover h-full" data-testid="find-game-card">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-cinzel text-lg font-bold text-white">Find Game</h3>
                    <p className="text-white/50 text-sm">Join adventure</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Card 
              className="bg-gradient-to-br from-purple-900/20 to-purple-900/5 border-purple-500/20 card-hover cursor-pointer" 
              data-testid="roll-dice-card"
              onClick={() => { setRollResult(null); setDiceModalOpen(true); }}
            >
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <Dice6 className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="font-cinzel text-lg font-bold text-white">Roll Dice</h3>
                  <p className="text-white/50 text-sm">d4 to d100</p>
                </div>
              </CardContent>
            </Card>

            <Link to="/store">
              <Card className="bg-gradient-to-br from-yellow-900/20 to-yellow-900/5 border-yellow-500/20 card-hover h-full" data-testid="store-card">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 text-yellow-400" />
                  </div>
                  <div>
                    <h3 className="font-cinzel text-lg font-bold text-white">Store</h3>
                    <p className="text-white/50 text-sm">Cosmetics & more</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* Characters Section */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-cinzel text-2xl font-bold text-white">Your Characters</h2>
              <Link to="/characters/create">
                <Button className="btn-primary" data-testid="create-char-btn">
                  <Plus className="w-4 h-4 mr-2" />
                  New Character
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : characters.length === 0 ? (
              <Card className="bg-[#121212] border-white/5">
                <CardContent className="p-12 text-center">
                  <Scroll className="w-16 h-16 text-white/20 mx-auto mb-4" />
                  <h3 className="font-cinzel text-xl text-white mb-2">No Characters Yet</h3>
                  <p className="text-white/50 mb-6">Create your first character to begin your adventure</p>
                  <Link to="/characters/create">
                    <Button className="btn-primary" data-testid="create-first-char">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Character
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <CharacterGrid characters={characters} />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

function CharacterGrid({ characters }) {
  const elements = [];
  for (let i = 0; i < characters.length; i++) {
    const char = characters[i];
    elements.push(
      <Link to={"/characters/" + char.character_id} key={char.character_id}>
        <Card className="bg-[#121212] border-white/5 card-hover" data-testid={"character-card-" + char.character_id}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-cinzel text-xl font-bold text-white">{char.name}</h3>
                <p className="text-white/50 text-sm">
                  Level {char.level} {char.race.replace(/_/g, ' ')} {char.character_class}
                </p>
              </div>
              {char.active_adventure_id && (
                <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">
                  In Adventure
                </span>
              )}
            </div>
            <StatGrid stats={char.stats} />
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-4">
                <span className="text-red-400">HP: {char.current_hp}/{char.max_hp}</span>
                <span className="text-blue-400">MP: {char.mana_points}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-white/30" />
            </div>
          </CardContent>
        </Card>
      </Link>
    );
  }
  return <>{elements}</>;
}

function StatGrid({ stats }) {
  const statNames = ["STR", "DEX", "CON", "INT", "WIS", "CHA", "LUCK"];
  const elements = [];
  for (let i = 0; i < statNames.length; i++) {
    const stat = statNames[i];
    elements.push(
      <div key={stat} className="text-center">
        <p className={"text-xs stat-" + stat.toLowerCase()}>{stat}</p>
        <p className="text-white font-mono text-sm">{stats[stat]}</p>
      </div>
    );
  }
  return <div className="grid grid-cols-7 gap-2 mb-4">{elements}</div>;
}
