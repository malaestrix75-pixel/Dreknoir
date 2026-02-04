import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Textarea } from "../components/ui/textarea";
import { ArrowLeft, ArrowRight, Check, Sparkles, AlertCircle } from "lucide-react";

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

  useEffect(() => { fetchGameData(); }, []);

  const fetchGameData = async () => {
    try {
      const racesRes = await axios.get(`${API}/game/races`);
      const classesRes = await axios.get(`${API}/game/classes`);
      setRaces(racesRes.data.races);
      setClasses(classesRes.data.classes);
    } catch (err) { console.error("Error:", err); }
    finally { setLoading(false); }
  };

  const handleStatChange = (stat, delta) => {
    let currentVal = 10;
    if (stat === "STR") currentVal = statSTR;
    else if (stat === "DEX") currentVal = statDEX;
    else if (stat === "CON") currentVal = statCON;
    else if (stat === "INT") currentVal = statINT;
    else if (stat === "WIS") currentVal = statWIS;
    else if (stat === "CHA") currentVal = statCHA;
    else if (stat === "LUCK") currentVal = statLUCK;
    
    const newValue = currentVal + delta;
    if (newValue < 3 || newValue > 20) return;
    const newTotal = totalPoints + delta;
    if (newTotal > 100) return;
    
    if (stat === "STR") setStatSTR(newValue);
    else if (stat === "DEX") setStatDEX(newValue);
    else if (stat === "CON") setStatCON(newValue);
    else if (stat === "INT") setStatINT(newValue);
    else if (stat === "WIS") setStatWIS(newValue);
    else if (stat === "CHA") setStatCHA(newValue);
    else if (stat === "LUCK") setStatLUCK(newValue);
  };

  const handleCreate = async () => {
    setError("");
    if (!charName.trim()) { setError("Name required"); return; }
    if (!charRace) { setError("Select a race"); return; }
    if (!charClass) { setError("Select a class"); return; }
    if (totalPoints !== 100) { setError("Stats must total 100"); return; }
    setCreating(true);
    try {
      const response = await axios.post(`${API}/characters`, { 
        name: charName, 
        race: charRace, 
        character_class: charClass, 
        stats: { STR: statSTR, DEX: statDEX, CON: statCON, INT: statINT, WIS: statWIS, CHA: statCHA, LUCK: statLUCK }, 
        backstory: backstory 
      }, { headers: { Authorization: `Bearer ${token}` } });
      navigate("/characters/" + response.data.character_id);
    } catch (err) { setError(err.response?.data?.detail || "Failed"); }
    finally { setCreating(false); }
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

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="character-create">
      <header className="bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-white/60 hover:text-white">
            <ArrowLeft className="w-4 h-4" />Back
          </Link>
          <div className="flex items-center gap-2">
            <StepBubble num={1} current={step} />
            <StepBubble num={2} current={step} />
            <StepBubble num={3} current={step} />
            <StepBubble num={4} current={step} />
          </div>
          <div className="w-16" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-400">{error}</span>
          </div>
        )}

        {step === 1 && (
          <div>
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Choose Your Race</h1>
            <p className="text-white/60 mb-8">Each race has unique abilities and XP ratios</p>
            <div className="mb-6">
              <Label className="text-white/70 mb-2 block">Character Name</Label>
              <Input value={charName} onChange={(e) => setCharName(e.target.value)} placeholder="Enter name" className="bg-black/30 border-white/10 text-white text-lg py-6" />
            </div>
            <div className="max-h-[400px] overflow-y-auto pr-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <RaceSelector races={races} selected={charRace} onSelect={setCharRace} />
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Choose Your Class</h1>
            <p className="text-white/60 mb-8">Your combat style and abilities</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ClassSelector classes={classes} selected={charClass} onSelect={setCharClass} />
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Allocate Stats</h1>
            <p className="text-white/60 mb-2">Distribute 100 points (3-20 each)</p>
            <div className={"text-lg font-mono mb-8 " + (pointsRemaining === 0 ? "text-green-400" : "text-yellow-400")}>Points Remaining: {pointsRemaining}</div>
            <div className="space-y-6">
              <StatRow label="STR" sub="Strength" val={statSTR} col="#ef4444" dec={() => handleStatChange("STR", -1)} inc={() => handleStatChange("STR", 1)} canDec={statSTR > 3} canInc={statSTR < 20 && pointsRemaining > 0} />
              <StatRow label="DEX" sub="Dexterity" val={statDEX} col="#22c55e" dec={() => handleStatChange("DEX", -1)} inc={() => handleStatChange("DEX", 1)} canDec={statDEX > 3} canInc={statDEX < 20 && pointsRemaining > 0} />
              <StatRow label="CON" sub="Constitution" val={statCON} col="#f97316" dec={() => handleStatChange("CON", -1)} inc={() => handleStatChange("CON", 1)} canDec={statCON > 3} canInc={statCON < 20 && pointsRemaining > 0} />
              <StatRow label="INT" sub="Intelligence" val={statINT} col="#3b82f6" dec={() => handleStatChange("INT", -1)} inc={() => handleStatChange("INT", 1)} canDec={statINT > 3} canInc={statINT < 20 && pointsRemaining > 0} />
              <StatRow label="WIS" sub="Wisdom" val={statWIS} col="#a855f7" dec={() => handleStatChange("WIS", -1)} inc={() => handleStatChange("WIS", 1)} canDec={statWIS > 3} canInc={statWIS < 20 && pointsRemaining > 0} />
              <StatRow label="CHA" sub="Charisma" val={statCHA} col="#ec4899" dec={() => handleStatChange("CHA", -1)} inc={() => handleStatChange("CHA", 1)} canDec={statCHA > 3} canInc={statCHA < 20 && pointsRemaining > 0} />
              <StatRow label="LUCK" sub="Luck" val={statLUCK} col="#eab308" dec={() => handleStatChange("LUCK", -1)} inc={() => handleStatChange("LUCK", 1)} canDec={statLUCK > 3} canInc={statLUCK < 20 && pointsRemaining > 0} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Finalize Character</h1>
            <p className="text-white/60 mb-8">Review and add backstory</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <Label className="text-white/70 mb-2 block">Backstory (Optional)</Label>
                <Textarea value={backstory} onChange={(e) => setBackstory(e.target.value)} placeholder="Your character's history..." className="bg-black/30 border-white/10 text-white min-h-[200px]" />
              </div>
              <Card className="bg-[#121212] border-white/5">
                <CardHeader><CardTitle className="font-cinzel text-xl text-white">Summary</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div><span className="text-white/50 text-sm">Name</span><p className="text-white font-bold">{charName || "Unnamed"}</p></div>
                  <div><span className="text-white/50 text-sm">Race</span><p className="text-white">{selectedRace?.name || "None"}</p></div>
                  <div><span className="text-white/50 text-sm">Class</span><p className="text-white">{selectedClass?.name || "None"}</p></div>
                  <StatSummary STR={statSTR} DEX={statDEX} CON={statCON} INT={statINT} WIS={statWIS} CHA={statCHA} LUCK={statLUCK} />
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-12 pt-6 border-t border-white/10">
          <Button variant="outline" className="border-white/10 text-white hover:bg-white/10" onClick={() => setStep(step - 1)} disabled={step === 1}>
            <ArrowLeft className="w-4 h-4 mr-2" />Previous
          </Button>
          {step < 4 ? (
            <Button className="btn-primary" onClick={() => setStep(step + 1)} disabled={(step === 1 && (!charName || !charRace)) || (step === 2 && !charClass) || (step === 3 && pointsRemaining !== 0)}>
              Next<ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button className="btn-primary" onClick={handleCreate} disabled={creating}>
              {creating ? "Creating..." : <><Sparkles className="w-4 h-4 mr-2" />Create Character</>}
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}

function StepBubble(props) {
  let c = "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ";
  if (props.current === props.num) c += "bg-red-500 text-white";
  else if (props.current > props.num) c += "bg-green-500/20 text-green-400";
  else c += "bg-white/10 text-white/40";
  return <div className={c}>{props.current > props.num ? <Check className="w-4 h-4" /> : props.num}</div>;
}

function RaceSelector(props) {
  const keys = Object.keys(props.races);
  const elements = [];
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    elements.push(<RaceCard key={key} raceKey={key} race={props.races[key]} selected={props.selected} onSelect={props.onSelect} />);
  }
  return <>{elements}</>;
}

function RaceCard(props) {
  const isSelected = props.selected === props.raceKey;
  return (
    <Card className={"bg-[#121212] border-white/5 cursor-pointer " + (isSelected ? "ring-2 ring-red-500" : "hover:border-white/20")} onClick={() => props.onSelect(props.raceKey)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-cinzel text-lg font-bold text-white">{props.race.name}</h3>
          <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">XP {props.race.xp_ratio}:1</span>
        </div>
        <p className="text-white/50 text-sm mb-3">{props.race.description}</p>
        <p className="text-xs text-white/40">{props.race.abilities.join(", ")}</p>
      </CardContent>
    </Card>
  );
}

function ClassSelector(props) {
  const keys = Object.keys(props.classes);
  const elements = [];
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    elements.push(<ClassCard key={key} classKey={key} cls={props.classes[key]} selected={props.selected} onSelect={props.onSelect} />);
  }
  return <>{elements}</>;
}

function ClassCard(props) {
  const isSelected = props.selected === props.classKey;
  return (
    <Card className={"bg-[#121212] border-white/5 cursor-pointer " + (isSelected ? "ring-2 ring-red-500" : "hover:border-white/20")} onClick={() => props.onSelect(props.classKey)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-cinzel text-lg font-bold text-white">{props.cls.name}</h3>
          <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">{props.cls.hit_die}</span>
        </div>
        <p className="text-white/50 text-sm mb-3">{props.cls.description}</p>
        <p className="text-xs text-white/40">Primary: {props.cls.primary_stats.join(", ")}</p>
      </CardContent>
    </Card>
  );
}

function StatRow(props) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-32">
        <span className="font-bold" style={{ color: props.col }}>{props.label}</span>
        <span className="text-white/40 text-sm ml-2">{props.sub}</span>
      </div>
      <Button variant="outline" size="sm" className="border-white/10 text-white" onClick={props.dec} disabled={!props.canDec}>-</Button>
      <div className="w-16 text-center"><span className="text-2xl font-mono text-white">{props.val}</span></div>
      <Button variant="outline" size="sm" className="border-white/10 text-white" onClick={props.inc} disabled={!props.canInc}>+</Button>
      <div className="flex-1">
        <div className="h-3 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full" style={{ width: ((props.val - 3) / 17 * 100) + "%", backgroundColor: props.col }} />
        </div>
      </div>
    </div>
  );
}

function StatSummary(props) {
  return (
    <div>
      <span className="text-white/50 text-sm">Stats</span>
      <div className="grid grid-cols-7 gap-2 mt-2 text-center text-xs">
        <div><span style={{color:"#ef4444"}}>STR</span><p className="text-white">{props.STR}</p></div>
        <div><span style={{color:"#22c55e"}}>DEX</span><p className="text-white">{props.DEX}</p></div>
        <div><span style={{color:"#f97316"}}>CON</span><p className="text-white">{props.CON}</p></div>
        <div><span style={{color:"#3b82f6"}}>INT</span><p className="text-white">{props.INT}</p></div>
        <div><span style={{color:"#a855f7"}}>WIS</span><p className="text-white">{props.WIS}</p></div>
        <div><span style={{color:"#ec4899"}}>CHA</span><p className="text-white">{props.CHA}</p></div>
        <div><span style={{color:"#eab308"}}>LUCK</span><p className="text-white">{props.LUCK}</p></div>
      </div>
    </div>
  );
}

export default CharacterCreate;
