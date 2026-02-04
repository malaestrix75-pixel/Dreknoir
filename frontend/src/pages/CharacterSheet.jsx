import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { 
  ArrowLeft, Sword, Shield, Heart, Sparkles, 
  Flame, Scroll, Package, Star
} from "lucide-react";

const STAT_COLORS = {
  STR: "bg-stat-str",
  DEX: "bg-stat-dex",
  CON: "bg-stat-con",
  INT: "bg-stat-int",
  WIS: "bg-stat-wis",
  CHA: "bg-stat-cha",
  LUCK: "bg-stat-luck",
};

const STAT_TEXT_COLORS = {
  STR: "stat-str",
  DEX: "stat-dex",
  CON: "stat-con",
  INT: "stat-int",
  WIS: "stat-wis",
  CHA: "stat-cha",
  LUCK: "stat-luck",
};

const CharacterSheet = () => {
  const { characterId } = useParams();
  const { token } = useAuth();
  const [character, setCharacter] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCharacter();
  }, [characterId]);

  const fetchCharacter = async () => {
    try {
      const response = await axios.get(`${API}/characters/${characterId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCharacter(response.data);
    } catch (error) {
      console.error("Error fetching character:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!character) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/60 mb-4">Character not found</p>
          <Link to="/dashboard">
            <Button className="btn-primary">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const hpPercent = (character.current_hp / character.max_hp) * 100;
  const xpForNextLevel = character.level * 1000 * character.xp_ratio;
  const xpPercent = (character.experience / xpForNextLevel) * 100;

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="character-sheet">
      {/* Header */}
      <header className="bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-white/60 hover:text-white" data-testid="back-to-dashboard">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          {character.active_adventure_id && (
            <Link to={`/game/${character.active_adventure_id}`}>
              <Button className="btn-primary" data-testid="continue-adventure">
                <Sword className="w-4 h-4 mr-2" />
                Continue Adventure
              </Button>
            </Link>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Character Header */}
            <Card className="bg-[#121212] border-white/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center">
                    <Flame className="w-12 h-12 text-white" />
                  </div>
                  <div className="flex-1">
                    <h1 className="font-cinzel text-3xl font-bold text-white mb-1" data-testid="character-name">
                      {character.name}
                    </h1>
                    <p className="text-white/60 mb-4">
                      Level {character.level} {character.race.replace(/_/g, ' ')} {character.character_class}
                    </p>
                    
                    {/* HP Bar */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="flex items-center gap-1 text-red-400">
                          <Heart className="w-4 h-4" />
                          Health
                        </span>
                        <span className="text-white/60">{character.current_hp} / {character.max_hp}</span>
                      </div>
                      <Progress value={hpPercent} className="h-3 bg-white/10" />
                    </div>
                    
                    {/* XP Bar */}
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="flex items-center gap-1 text-yellow-400">
                          <Star className="w-4 h-4" />
                          Experience
                        </span>
                        <span className="text-white/60">{character.experience} / {xpForNextLevel}</span>
                      </div>
                      <Progress value={xpPercent} className="h-2 bg-white/10" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <Card className="bg-[#121212] border-white/5">
              <CardHeader>
                <CardTitle className="font-cinzel text-xl text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-400" />
                  Attributes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-4">
                  {Object.entries(character.stats).map(([stat, value]) => {
                    const modifier = Math.floor((value - 10) / 2);
                    const modString = modifier >= 0 ? `+${modifier}` : `${modifier}`;
                    return (
                      <div key={stat} className="text-center" data-testid={`stat-display-${stat}`}>
                        <div className={`w-full aspect-square rounded-lg ${STAT_COLORS[stat]} bg-opacity-20 flex flex-col items-center justify-center mb-2`}>
                          <span className={`text-2xl font-mono font-bold ${STAT_TEXT_COLORS[stat]}`}>{value}</span>
                          <span className="text-white/60 text-xs">{modString}</span>
                        </div>
                        <p className={`text-sm font-bold ${STAT_TEXT_COLORS[stat]}`}>{stat}</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Backstory */}
            {character.backstory && (
              <Card className="bg-[#121212] border-white/5">
                <CardHeader>
                  <CardTitle className="font-cinzel text-xl text-white flex items-center gap-2">
                    <Scroll className="w-5 h-5 text-amber-400" />
                    Backstory
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-white/70 leading-relaxed">{character.backstory}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Combat Stats */}
            <Card className="bg-[#121212] border-white/5">
              <CardHeader>
                <CardTitle className="font-cinzel text-lg text-white">Combat</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Combat Points</span>
                  <span className="text-purple-400 font-mono">{character.combat_points}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">Mana Points</span>
                  <span className="text-blue-400 font-mono">{character.mana_points}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/60">XP Ratio</span>
                  <span className="text-yellow-400 font-mono">{character.xp_ratio}:1</span>
                </div>
              </CardContent>
            </Card>

            {/* Abilities */}
            <Card className="bg-[#121212] border-white/5">
              <CardHeader>
                <CardTitle className="font-cinzel text-lg text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Abilities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {character.abilities.map((ability) => (
                    <div key={ability} className="px-3 py-2 bg-white/5 rounded-lg text-white/70 text-sm">
                      {ability}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Skills */}
            <Card className="bg-[#121212] border-white/5">
              <CardHeader>
                <CardTitle className="font-cinzel text-lg text-white">Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {character.skills.map((skill) => (
                    <span key={skill} className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Inventory */}
            <Card className="bg-[#121212] border-white/5">
              <CardHeader>
                <CardTitle className="font-cinzel text-lg text-white flex items-center gap-2">
                  <Package className="w-4 h-4 text-amber-400" />
                  Inventory
                </CardTitle>
              </CardHeader>
              <CardContent>
                {character.inventory.length === 0 ? (
                  <p className="text-white/40 text-sm text-center py-4">No items yet</p>
                ) : (
                  <div className="space-y-2">
                    {character.inventory.map((item, idx) => (
                      <div key={idx} className="px-3 py-2 bg-white/5 rounded-lg text-white/70 text-sm">
                        {item.name}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CharacterSheet;
