import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { ArrowLeft, Sword, Shield, Heart, Sparkles, Flame, Scroll, Package, Star } from "lucide-react";

function CharacterSheet() {
  const { characterId } = useParams();
  const { token } = useAuth();
  const [character, setCharacter] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchCharacter(); }, [characterId]);

  const fetchCharacter = async () => {
    try {
      const response = await axios.get(`${API}/characters/${characterId}`, { headers: { Authorization: `Bearer ${token}` } });
      setCharacter(response.data);
    } catch (error) { console.error("Error:", error); }
    finally { setLoading(false); }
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
        <p className="text-white/60">Not found</p>
        <Link to="/dashboard"><Button className="btn-primary ml-4">Back</Button></Link>
      </div>
    );
  }

  const hpPercent = (character.current_hp / character.max_hp) * 100;
  const xpForNextLevel = character.level * 1000 * character.xp_ratio;
  const xpPercent = (character.experience / xpForNextLevel) * 100;

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="character-sheet">
      <header className="bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-white/60 hover:text-white">
            <ArrowLeft className="w-4 h-4" />Back
          </Link>
          {character.active_adventure_id && (
            <Link to={"/game/" + character.active_adventure_id}>
              <Button className="btn-primary"><Sword className="w-4 h-4 mr-2" />Continue</Button>
            </Link>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-[#121212] border-white/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center">
                    <Flame className="w-12 h-12 text-white" />
                  </div>
                  <div className="flex-1">
                    <h1 className="font-cinzel text-3xl font-bold text-white mb-1">{character.name}</h1>
                    <p className="text-white/60 mb-4">Level {character.level} {character.race.replace(/_/g, ' ')} {character.character_class}</p>
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="flex items-center gap-1 text-red-400"><Heart className="w-4 h-4" />Health</span>
                        <span className="text-white/60">{character.current_hp} / {character.max_hp}</span>
                      </div>
                      <Progress value={hpPercent} className="h-3 bg-white/10" />
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="flex items-center gap-1 text-yellow-400"><Star className="w-4 h-4" />XP</span>
                        <span className="text-white/60">{character.experience} / {xpForNextLevel}</span>
                      </div>
                      <Progress value={xpPercent} className="h-2 bg-white/10" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#121212] border-white/5">
              <CardHeader><CardTitle className="font-cinzel text-xl text-white flex items-center gap-2"><Shield className="w-5 h-5 text-blue-400" />Attributes</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-4">
                  <StatBlock stat="STR" value={character.stats.STR} color="#ef4444" />
                  <StatBlock stat="DEX" value={character.stats.DEX} color="#22c55e" />
                  <StatBlock stat="CON" value={character.stats.CON} color="#f97316" />
                  <StatBlock stat="INT" value={character.stats.INT} color="#3b82f6" />
                  <StatBlock stat="WIS" value={character.stats.WIS} color="#a855f7" />
                  <StatBlock stat="CHA" value={character.stats.CHA} color="#ec4899" />
                  <StatBlock stat="LUCK" value={character.stats.LUCK} color="#eab308" />
                </div>
              </CardContent>
            </Card>

            {character.backstory && (
              <Card className="bg-[#121212] border-white/5">
                <CardHeader><CardTitle className="font-cinzel text-xl text-white flex items-center gap-2"><Scroll className="w-5 h-5 text-amber-400" />Backstory</CardTitle></CardHeader>
                <CardContent><p className="text-white/70 leading-relaxed">{character.backstory}</p></CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card className="bg-[#121212] border-white/5">
              <CardHeader><CardTitle className="font-cinzel text-lg text-white">Combat</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between"><span className="text-white/60">Combat Points</span><span className="text-purple-400 font-mono">{character.combat_points}</span></div>
                <div className="flex items-center justify-between"><span className="text-white/60">Mana Points</span><span className="text-blue-400 font-mono">{character.mana_points}</span></div>
                <div className="flex items-center justify-between"><span className="text-white/60">XP Ratio</span><span className="text-yellow-400 font-mono">{character.xp_ratio}:1</span></div>
              </CardContent>
            </Card>

            <Card className="bg-[#121212] border-white/5">
              <CardHeader><CardTitle className="font-cinzel text-lg text-white flex items-center gap-2"><Sparkles className="w-4 h-4 text-purple-400" />Abilities</CardTitle></CardHeader>
              <CardContent><AbilityList items={character.abilities} /></CardContent>
            </Card>

            <Card className="bg-[#121212] border-white/5">
              <CardHeader><CardTitle className="font-cinzel text-lg text-white">Skills</CardTitle></CardHeader>
              <CardContent><SkillList items={character.skills} /></CardContent>
            </Card>

            <Card className="bg-[#121212] border-white/5">
              <CardHeader><CardTitle className="font-cinzel text-lg text-white flex items-center gap-2"><Package className="w-4 h-4 text-amber-400" />Inventory</CardTitle></CardHeader>
              <CardContent>
                {character.inventory.length === 0 ? (
                  <p className="text-white/40 text-sm text-center py-4">No items</p>
                ) : (
                  <InventoryList items={character.inventory} />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatBlock(props) {
  const modifier = Math.floor((props.value - 10) / 2);
  const modString = modifier >= 0 ? "+" + modifier : String(modifier);
  return (
    <div className="text-center">
      <div className="w-full aspect-square rounded-lg flex flex-col items-center justify-center mb-2" style={{ backgroundColor: props.color + "20" }}>
        <span className="text-2xl font-mono font-bold" style={{ color: props.color }}>{props.value}</span>
        <span className="text-white/60 text-xs">{modString}</span>
      </div>
      <p className="text-sm font-bold" style={{ color: props.color }}>{props.stat}</p>
    </div>
  );
}

function AbilityList(props) {
  const elements = [];
  for (let i = 0; i < props.items.length; i++) {
    elements.push(<div key={i} className="px-3 py-2 bg-white/5 rounded-lg text-white/70 text-sm">{props.items[i]}</div>);
  }
  return <div className="space-y-2">{elements}</div>;
}

function SkillList(props) {
  const elements = [];
  for (let i = 0; i < props.items.length; i++) {
    elements.push(<span key={i} className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-sm">{props.items[i]}</span>);
  }
  return <div className="flex flex-wrap gap-2">{elements}</div>;
}

function InventoryList(props) {
  const elements = [];
  for (let i = 0; i < props.items.length; i++) {
    elements.push(<div key={i} className="px-3 py-2 bg-white/5 rounded-lg text-white/70 text-sm">{props.items[i].name}</div>);
  }
  return <div className="space-y-2">{elements}</div>;
}

export default CharacterSheet;
