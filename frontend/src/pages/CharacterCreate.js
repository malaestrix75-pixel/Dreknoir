import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Textarea } from "../components/ui/textarea";
import { ArrowLeft, ArrowRight, Check, Sparkles, Info, AlertCircle } from "lucide-react";

function CharacterCreate() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [races, setRaces] = useState({});
  const [classes, setClasses] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [charName, setCharName] = useState("");
  const [charRace, setCharRace] = useState("");
  const [charClass, setCharClass] = useState("");
  const [backstory, setBackstory] = useState("");
  const [statSTR, setStatSTR] = useState(14);
  const [statDEX, setStatDEX] = useState(14);
  const [statCON, setStatCON] = useState(14);
  const [statINT, setStatINT] = useState(14);
  const [statWIS, setStatWIS] = useState(14);
  const [statCHA, setStatCHA] = useState(15);
  const [statLUCK, setStatLUCK] = useState(15);

  const totalPoints = statSTR + statDEX + statCON + statINT + statWIS + statCHA + statLUCK;
  const pointsRemaining = 100 - totalPoints;

  useEffect(() => {
    fetchGameData();
  }, []);

  const fetchGameData = async () => {
    try {
      const racesRes = await axios.get(`${API}/game/races`);
      const classesRes = await axios.get(`${API}/game/classes`);
      setRaces(racesRes.data.races);
      setClasses(classesRes.data.classes);
    } catch (err) {
      console.error("Error fetching game data:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateStat = (stat, delta) => {
    const getVal = () => {
      if (stat === "STR") return statSTR;
      if (stat === "DEX") return statDEX;
      if (stat === "CON") return statCON;
      if (stat === "INT") return statINT;
      if (stat === "WIS") return statWIS;
      if (stat === "CHA") return statCHA;
      if (stat === "LUCK") return statLUCK;
      return 10;
    };
    const newValue = getVal() + delta;
    if (newValue < 3 || newValue > 20) return;
    const newTotal = totalPoints + delta;
    if (newTotal > 100) return;
    
    if (stat === "STR") setStatSTR(newValue);
    if (stat === "DEX") setStatDEX(newValue);
    if (stat === "CON") setStatCON(newValue);
    if (stat === "INT") setStatINT(newValue);
    if (stat === "WIS") setStatWIS(newValue);
    if (stat === "CHA") setStatCHA(newValue);
    if (stat === "LUCK") setStatLUCK(newValue);
  };

  const handleCreate = async () => {
    setError("");
    if (!charName.trim()) { setError("Character name is required"); return; }
    if (!charRace) { setError("Please select a race"); return; }
    if (!charClass) { setError("Please select a class"); return; }
    if (totalPoints !== 100) { setError("Stats must total exactly 100 points"); return; }

    setCreating(true);
    try {
      const charData = {
        name: charName,
        race: charRace,
        character_class: charClass,
        stats: { STR: statSTR, DEX: statDEX, CON: statCON, INT: statINT, WIS: statWIS, CHA: statCHA, LUCK: statLUCK },
        backstory: backstory,
        portrait_url: "",
      };
      const response = await axios.post(`${API}/characters`, charData, {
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

  const selectedRace = races[charRace];
  const selectedClass = classes[charClass];
  const raceKeys = Object.keys(races);
  const classKeys = Object.keys(classes);

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="character-create">
      <header className="bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-white/60 hover:text-white" data-testid="back-to-dashboard">
            <ArrowLeft className="w-4 h-4" />Back
          </Link>
          <div className="flex items-center gap-2">
            <StepIndicator num={1} current={step} />
            <StepIndicator num={2} current={step} />
            <StepIndicator num={3} current={step} />
            <StepIndicator num={4} current={step} />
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

        {step === 1 && (
          <div className="animate-fade-in-up">
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Choose Your Race</h1>
            <p className="text-white/60 mb-8">Each race has unique abilities and XP ratios</p>
            <div className="mb-6">
              <Label className="text-white/70 mb-2 block">Character Name</Label>
              <Input
                value={charName}
                onChange={(e) => setCharName(e.target.value)}
                placeholder="Enter your character's name"
                className="bg-black/30 border-white/10 text-white placeholder:text-white/30 text-lg py-6"
                data-testid="character-name-input"
              />
            </div>
            <div className="max-h-[400px] overflow-y-auto pr-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {raceKeys.map((key) => {
                const race = races[key];
                return (
                  <Card
                    key={key}
                    className={`bg-[#121212] border-white/5 cursor-pointer transition-all ${charRace === key ? "ring-2 ring-red-500 border-red-500/50" : "hover:border-white/20"}`}
                    onClick={() => setCharRace(key)}
                    data-testid={`race-${key}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-cinzel text-lg font-bold text-white">{race.name}</h3>
                        <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">XP {race.xp_ratio}:1</span>
                      </div>
                      <p className="text-white/50 text-sm mb-3">{race.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {race.abilities.map((ab) => (
                          <span key={ab} className="text-xs bg-white/5 text-white/60 px-2 py-1 rounded">{ab}</span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in-up">
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Choose Your Class</h1>
            <p className="text-white/60 mb-8">Your class defines your combat style and abilities</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {classKeys.map((key) => {
                const cls = classes[key];
                return (
                  <Card
                    key={key}
                    className={`bg-[#121212] border-white/5 cursor-pointer transition-all ${charClass === key ? "ring-2 ring-red-500 border-red-500/50" : "hover:border-white/20"}`}
                    onClick={() => setCharClass(key)}
                    data-testid={`class-${key}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-cinzel text-lg font-bold text-white">{cls.name}</h3>
                        <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">{cls.hit_die}</span>
                      </div>
                      <p className="text-white/50 text-sm mb-3">{cls.description}</p>
                      <p className="text-xs text-white/40">Primary: {cls.primary_stats.join(", ")}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in-up">
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Allocate Stats</h1>
            <p className="text-white/60 mb-2">Distribute 100 points (3-20 per stat)</p>
            <div className={`text-lg font-mono mb-8 ${pointsRemaining === 0 ? 'text-green-400' : pointsRemaining < 0 ? 'text-red-400' : 'text-yellow-400'}`}>
              Points Remaining: {pointsRemaining}
            </div>
            <div className="space-y-6">
              <StatRow label="STR" subLabel="Strength" value={statSTR} color="#ef4444" onDec={() => updateStat("STR", -1)} onInc={() => updateStat("STR", 1)} canDec={statSTR > 3} canInc={statSTR < 20 && pointsRemaining > 0} />
              <StatRow label="DEX" subLabel="Dexterity" value={statDEX} color="#22c55e" onDec={() => updateStat("DEX", -1)} onInc={() => updateStat("DEX", 1)} canDec={statDEX > 3} canInc={statDEX < 20 && pointsRemaining > 0} />
              <StatRow label="CON" subLabel="Constitution" value={statCON} color="#f97316" onDec={() => updateStat("CON", -1)} onInc={() => updateStat("CON", 1)} canDec={statCON > 3} canInc={statCON < 20 && pointsRemaining > 0} />
              <StatRow label="INT" subLabel="Intelligence" value={statINT} color="#3b82f6" onDec={() => updateStat("INT", -1)} onInc={() => updateStat("INT", 1)} canDec={statINT > 3} canInc={statINT < 20 && pointsRemaining > 0} />
              <StatRow label="WIS" subLabel="Wisdom" value={statWIS} color="#a855f7" onDec={() => updateStat("WIS", -1)} onInc={() => updateStat("WIS", 1)} canDec={statWIS > 3} canInc={statWIS < 20 && pointsRemaining > 0} />
              <StatRow label="CHA" subLabel="Charisma" value={statCHA} color="#ec4899" onDec={() => updateStat("CHA", -1)} onInc={() => updateStat("CHA", 1)} canDec={statCHA > 3} canInc={statCHA < 20 && pointsRemaining > 0} />
              <StatRow label="LUCK" subLabel="Luck" value={statLUCK} color="#eab308" onDec={() => updateStat("LUCK", -1)} onInc={() => updateStat("LUCK", 1)} canDec={statLUCK > 3} canInc={statLUCK < 20 && pointsRemaining > 0} />
            </div>
            {selectedRace && (
              <div className="mt-8 p-4 bg-white/5 rounded-lg">
                <h3 className="text-white/70 text-sm mb-2 flex items-center gap-2"><Info className="w-4 h-4" />Racial Bonuses ({selectedRace.name})</h3>
                <p className="text-white/50 text-sm">Bonuses applied after base allocation</p>
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="animate-fade-in-up">
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Finalize Character</h1>
            <p className="text-white/60 mb-8">Add a backstory and review your character</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <Label className="text-white/70 mb-2 block">Backstory (Optional)</Label>
                <Textarea
                  value={backstory}
                  onChange={(e) => setBackstory(e.target.value)}
                  placeholder="Tell the tale of your character's past..."
                  className="bg-black/30 border-white/10 text-white placeholder:text-white/30 min-h-[200px]"
                  data-testid="backstory-input"
                />
              </div>
              <Card className="bg-[#121212] border-white/5">
                <CardHeader><CardTitle className="font-cinzel text-xl text-white">Character Summary</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div><span className="text-white/50 text-sm">Name</span><p className="text-white font-bold">{charName || "Unnamed"}</p></div>
                  <div><span className="text-white/50 text-sm">Race</span><p className="text-white">{selectedRace?.name || "Not selected"}</p></div>
                  <div><span className="text-white/50 text-sm">Class</span><p className="text-white">{selectedClass?.name || "Not selected"}</p></div>
                  <div>
                    <span className="text-white/50 text-sm">Stats</span>
                    <div className="grid grid-cols-7 gap-2 mt-2">
                      <StatMini label="STR" value={statSTR} color="#ef4444" />
                      <StatMini label="DEX" value={statDEX} color="#22c55e" />
                      <StatMini label="CON" value={statCON} color="#f97316" />
                      <StatMini label="INT" value={statINT} color="#3b82f6" />
                      <StatMini label="WIS" value={statWIS} color="#a855f7" />
                      <StatMini label="CHA" value={statCHA} color="#ec4899" />
                      <StatMini label="LUCK" value={statLUCK} color="#eab308" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-12 pt-6 border-t border-white/10">
          <Button variant="outline" className="border-white/10 text-white hover:bg-white/10" onClick={() => setStep(step - 1)} disabled={step === 1} data-testid="prev-step">
            <ArrowLeft className="w-4 h-4 mr-2" />Previous
          </Button>
          {step < 4 ? (
            <Button className="btn-primary" onClick={() => setStep(step + 1)} disabled={(step === 1 && (!charName || !charRace)) || (step === 2 && !charClass) || (step === 3 && pointsRemaining !== 0)} data-testid="next-step">
              Next<ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button className="btn-primary" onClick={handleCreate} disabled={creating} data-testid="create-character">
              {creating ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Sparkles className="w-4 h-4 mr-2" />Create Character</>}
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}

function StepIndicator({ num, current }) {
  let classes = "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ";
  if (current === num) classes += "bg-red-500 text-white";
  else if (current > num) classes += "bg-green-500/20 text-green-400";
  else classes += "bg-white/10 text-white/40";
  return <div className={classes}>{current > num ? <Check className="w-4 h-4" /> : num}</div>;
}

function StatRow({ label, subLabel, value, color, onDec, onInc, canDec, canInc }) {
  return (
    <div className="flex items-center gap-4" data-testid={`stat-${label}`}>
      <div className="w-32">
        <span className="font-bold" style={{ color }}>{label}</span>
        <span className="text-white/40 text-sm ml-2">{subLabel}</span>
      </div>
      <Button variant="outline" size="sm" className="border-white/10 text-white hover:bg-white/10" onClick={onDec} disabled={!canDec} data-testid={`stat-${label}-dec`}>-</Button>
      <div className="w-16 text-center"><span className="text-2xl font-mono text-white">{value}</span></div>
      <Button variant="outline" size="sm" className="border-white/10 text-white hover:bg-white/10" onClick={onInc} disabled={!canInc} data-testid={`stat-${label}-inc`}>+</Button>
      <div className="flex-1">
        <div className="h-3 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full transition-all" style={{ width: `${((value - 3) / 17) * 100}%`, backgroundColor: color }} />
        </div>
      </div>
    </div>
  );
}

function StatMini({ label, value, color }) {
  return (
    <div className="text-center">
      <p className="text-xs" style={{ color }}>{label}</p>
      <p className="text-white font-mono">{value}</p>
    </div>
  );
}

export default CharacterCreate;
