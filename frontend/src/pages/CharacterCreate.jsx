import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Textarea } from "../components/ui/textarea";
import { ScrollArea } from "../components/ui/scroll-area";
import { 
  ArrowLeft, ArrowRight, Check, Flame, Sword, Shield, 
  Sparkles, Star, Info, AlertCircle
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

const CharacterCreate = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [races, setRaces] = useState({});
  const [classes, setClasses] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const [character, setCharacter] = useState({
    name: "",
    race: "",
    character_class: "",
    stats: { STR: 14, DEX: 14, CON: 14, INT: 14, WIS: 14, CHA: 15, LUCK: 15 },
    backstory: "",
    portrait_url: "",
  });

  const totalPoints = Object.values(character.stats).reduce((a, b) => a + b, 0);
  const pointsRemaining = 100 - totalPoints;

  useEffect(() => {
    fetchGameData();
  }, []);

  const fetchGameData = async () => {
    try {
      const [racesRes, classesRes] = await Promise.all([
        axios.get(`${API}/game/races`),
        axios.get(`${API}/game/classes`),
      ]);
      setRaces(racesRes.data.races);
      setClasses(classesRes.data.classes);
    } catch (err) {
      console.error("Error fetching game data:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateStat = (stat, delta) => {
    const newValue = character.stats[stat] + delta;
    if (newValue < 3 || newValue > 20) return;
    
    const newStats = { ...character.stats, [stat]: newValue };
    const newTotal = Object.values(newStats).reduce((a, b) => a + b, 0);
    
    if (newTotal > 100) return;
    
    setCharacter({ ...character, stats: newStats });
  };

  const handleCreate = async () => {
    setError("");
    
    if (!character.name.trim()) {
      setError("Character name is required");
      return;
    }
    if (!character.race) {
      setError("Please select a race");
      return;
    }
    if (!character.character_class) {
      setError("Please select a class");
      return;
    }
    if (totalPoints !== 100) {
      setError("Stats must total exactly 100 points");
      return;
    }

    setCreating(true);
    try {
      const response = await axios.post(`${API}/characters`, character, {
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate(`/characters/${response.data.character_id}`);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create character");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const selectedRace = races[character.race];
  const selectedClass = classes[character.character_class];

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="character-create">
      {/* Header */}
      <header className="bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-white/60 hover:text-white" data-testid="back-to-dashboard">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                  step === s
                    ? "bg-red-500 text-white"
                    : step > s
                    ? "bg-green-500/20 text-green-400"
                    : "bg-white/10 text-white/40"
                }`}
              >
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
            ))}
          </div>
          <div className="w-16" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6 flex items-center gap-3" data-testid="error-message">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-400">{error}</span>
          </div>
        )}

        {/* Step 1: Name & Race */}
        {step === 1 && (
          <div className="animate-fade-in-up">
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Choose Your Race</h1>
            <p className="text-white/60 mb-8">Each race has unique abilities and XP ratios</p>

            <div className="mb-6">
              <Label className="text-white/70 mb-2 block">Character Name</Label>
              <Input
                value={character.name}
                onChange={(e) => setCharacter({ ...character, name: e.target.value })}
                placeholder="Enter your character's name"
                className="bg-black/30 border-white/10 text-white placeholder:text-white/30 text-lg py-6"
                data-testid="character-name-input"
              />
            </div>

            <ScrollArea className="h-[400px] pr-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(races).map(([key, race]) => (
                  <Card
                    key={key}
                    className={`bg-[#121212] border-white/5 cursor-pointer transition-all ${
                      character.race === key ? "ring-2 ring-red-500 border-red-500/50" : "hover:border-white/20"
                    }`}
                    onClick={() => setCharacter({ ...character, race: key })}
                    data-testid={`race-${key}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-cinzel text-lg font-bold text-white">{race.name}</h3>
                        <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">
                          XP {race.xp_ratio}:1
                        </span>
                      </div>
                      <p className="text-white/50 text-sm mb-3">{race.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {race.abilities.map((ability) => (
                          <span key={ability} className="text-xs bg-white/5 text-white/60 px-2 py-1 rounded">
                            {ability}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* Step 2: Class */}
        {step === 2 && (
          <div className="animate-fade-in-up">
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Choose Your Class</h1>
            <p className="text-white/60 mb-8">Your class defines your combat style and abilities</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(classes).map(([key, cls]) => (
                <Card
                  key={key}
                  className={`bg-[#121212] border-white/5 cursor-pointer transition-all ${
                    character.character_class === key ? "ring-2 ring-red-500 border-red-500/50" : "hover:border-white/20"
                  }`}
                  onClick={() => setCharacter({ ...character, character_class: key })}
                  data-testid={`class-${key}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-cinzel text-lg font-bold text-white">{cls.name}</h3>
                      <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">
                        {cls.hit_die}
                      </span>
                    </div>
                    <p className="text-white/50 text-sm mb-3">{cls.description}</p>
                    <div className="flex items-center gap-2 text-xs text-white/40">
                      <span>Primary:</span>
                      {cls.primary_stats.map((stat) => (
                        <span key={stat} className={STAT_TEXT_COLORS[stat]}>{stat}</span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Stats */}
        {step === 3 && (
          <div className="animate-fade-in-up">
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Allocate Stats</h1>
            <p className="text-white/60 mb-2">Distribute 100 points (3-20 per stat)</p>
            <div className={`text-lg font-mono mb-8 ${pointsRemaining === 0 ? 'text-green-400' : pointsRemaining < 0 ? 'text-red-400' : 'text-yellow-400'}`}>
              Points Remaining: {pointsRemaining}
            </div>

            <div className="space-y-6">
              {["STR", "DEX", "CON", "INT", "WIS", "CHA", "LUCK"].map((stat) => {
                const statNames = {
                  STR: "Strength",
                  DEX: "Dexterity",
                  CON: "Constitution",
                  INT: "Intelligence",
                  WIS: "Wisdom",
                  CHA: "Charisma",
                  LUCK: "Luck",
                };
                return (
                  <div key={stat} className="flex items-center gap-4" data-testid={`stat-${stat}`}>
                    <div className="w-32">
                      <span className={`font-bold ${STAT_TEXT_COLORS[stat]}`}>{stat}</span>
                      <span className="text-white/40 text-sm ml-2">{statNames[stat]}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-white/10 text-white hover:bg-white/10"
                      onClick={() => updateStat(stat, -1)}
                      disabled={character.stats[stat] <= 3}
                      data-testid={`stat-${stat}-dec`}
                    >
                      -
                    </Button>
                    <div className="w-16 text-center">
                      <span className="text-2xl font-mono text-white">{character.stats[stat]}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-white/10 text-white hover:bg-white/10"
                      onClick={() => updateStat(stat, 1)}
                      disabled={character.stats[stat] >= 20 || pointsRemaining <= 0}
                      data-testid={`stat-${stat}-inc`}
                    >
                      +
                    </Button>
                    <div className="flex-1">
                      <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${STAT_COLORS[stat]} transition-all`}
                          style={{ width: `${((character.stats[stat] - 3) / 17) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedRace && (
              <div className="mt-8 p-4 bg-white/5 rounded-lg">
                <h3 className="text-white/70 text-sm mb-2 flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  Racial Bonuses ({selectedRace.name})
                </h3>
                <div className="flex gap-4 text-sm">
                  {Object.entries(selectedRace.stats).map(([stat, bonus]) => (
                    <span key={stat} className={STAT_TEXT_COLORS[stat]}>
                      {stat === "any" ? `+${bonus} Any` : `+${bonus} ${stat}`}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Backstory & Confirm */}
        {step === 4 && (
          <div className="animate-fade-in-up">
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Finalize Character</h1>
            <p className="text-white/60 mb-8">Add a backstory and review your character</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <Label className="text-white/70 mb-2 block">Backstory (Optional)</Label>
                <Textarea
                  value={character.backstory}
                  onChange={(e) => setCharacter({ ...character, backstory: e.target.value })}
                  placeholder="Tell the tale of your character's past..."
                  className="bg-black/30 border-white/10 text-white placeholder:text-white/30 min-h-[200px]"
                  data-testid="backstory-input"
                />
              </div>

              <Card className="bg-[#121212] border-white/5">
                <CardHeader>
                  <CardTitle className="font-cinzel text-xl text-white">Character Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <span className="text-white/50 text-sm">Name</span>
                    <p className="text-white font-bold">{character.name || "Unnamed"}</p>
                  </div>
                  <div>
                    <span className="text-white/50 text-sm">Race</span>
                    <p className="text-white">{selectedRace?.name || "Not selected"}</p>
                  </div>
                  <div>
                    <span className="text-white/50 text-sm">Class</span>
                    <p className="text-white">{selectedClass?.name || "Not selected"}</p>
                  </div>
                  <div>
                    <span className="text-white/50 text-sm">Stats</span>
                    <div className="grid grid-cols-7 gap-2 mt-2">
                      {Object.entries(character.stats).map(([stat, value]) => (
                        <div key={stat} className="text-center">
                          <p className={`text-xs ${STAT_TEXT_COLORS[stat]}`}>{stat}</p>
                          <p className="text-white font-mono">{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  {selectedRace && (
                    <div>
                      <span className="text-white/50 text-sm">Abilities</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedRace.abilities.map((a) => (
                          <span key={a} className="text-xs bg-white/5 text-white/60 px-2 py-1 rounded">{a}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-12 pt-6 border-t border-white/10">
          <Button
            variant="outline"
            className="border-white/10 text-white hover:bg-white/10"
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
            data-testid="prev-step"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          {step < 4 ? (
            <Button
              className="btn-primary"
              onClick={() => setStep(step + 1)}
              disabled={
                (step === 1 && (!character.name || !character.race)) ||
                (step === 2 && !character.character_class) ||
                (step === 3 && pointsRemaining !== 0)
              }
              data-testid="next-step"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              className="btn-primary"
              onClick={handleCreate}
              disabled={creating}
              data-testid="create-character"
            >
              {creating ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Create Character
                </>
              )}
            </Button>
          )}
        </div>
      </main>
    </div>
  );
};

export default CharacterCreate;
