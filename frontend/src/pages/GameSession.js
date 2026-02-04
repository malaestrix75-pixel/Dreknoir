import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { ArrowLeft, Send, Dice6, Users, Play, Square, Sparkles, Sword, Shield, RefreshCw } from "lucide-react";

function GameSession() {
  const { sessionId } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [selectedDice, setSelectedDice] = useState("d20");
  const [diceCount, setDiceCount] = useState(1);
  const [lastRoll, setLastRoll] = useState(null);
  const messagesEndRef = useRef(null);
  const pollingRef = useRef(null);

  useEffect(() => {
    fetchSession();
    fetchMessages();
    pollingRef.current = setInterval(fetchMessages, 3000);
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, [sessionId]);

  useEffect(() => {
    if (messagesEndRef.current) messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchSession = async () => {
    try {
      const response = await axios.get(`${API}/sessions/${sessionId}`, { headers: { Authorization: `Bearer ${token}` } });
      setSession(response.data);
    } catch (error) { if (error.response?.status === 403 || error.response?.status === 404) navigate("/lobby"); }
    finally { setLoading(false); }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`${API}/sessions/${sessionId}/messages?limit=100`, { headers: { Authorization: `Bearer ${token}` } });
      setMessages(response.data.messages);
    } catch (error) { console.error("Error:", error); }
  };

  const sendMessage = async () => {
    if (!messageInput.trim() || sending) return;
    setSending(true);
    try {
      await axios.post(`${API}/sessions/${sessionId}/message`, { message: messageInput, action_type: "chat" }, { headers: { Authorization: `Bearer ${token}` } });
      setMessageInput("");
      await fetchMessages();
    } catch (error) { alert(error.response?.data?.detail || "Failed"); }
    finally { setSending(false); }
  };

  const rollDice = async () => {
    setRolling(true);
    try {
      const response = await axios.post(`${API}/dice/roll`, { dice_type: selectedDice, count: diceCount, modifier: 0 }, { headers: { Authorization: `Bearer ${token}` } });
      setLastRoll(response.data);
      await axios.post(`${API}/sessions/${sessionId}/message`, { message: "🎲 Rolled " + diceCount + selectedDice + ": " + response.data.total, action_type: "dice_roll" }, { headers: { Authorization: `Bearer ${token}` } });
      await fetchMessages();
    } catch (error) { alert("Failed to roll"); }
    finally { setRolling(false); }
  };

  const startGame = async () => { try { await axios.post(`${API}/sessions/${sessionId}/start`, {}, { headers: { Authorization: `Bearer ${token}` } }); await fetchSession(); } catch (e) { alert("Failed"); } };
  const endGame = async () => { if (!window.confirm("End?")) return; try { await axios.post(`${API}/sessions/${sessionId}/end`, {}, { headers: { Authorization: `Bearer ${token}` } }); navigate("/lobby"); } catch (e) { alert("Failed"); } };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (!session) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <p className="text-white/60">Not found</p>
        <Link to="/lobby"><Button className="btn-primary ml-4">Back</Button></Link>
      </div>
    );
  }

  const isHost = session.host_user_id === user?.user_id;

  // Build message items without map
  const messageItems = [];
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const isGM = msg.is_gm;
    const isDice = msg.action_type === "dice_roll";
    let msgClass = "bg-white/5 border border-white/10";
    if (isGM) msgClass = "bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-500/20";
    if (isDice) msgClass = "bg-gradient-to-br from-yellow-900/40 to-yellow-900/20 border border-yellow-500/20";
    
    messageItems.push(
      <div key={msg.msg_id} className={isGM ? "flex justify-start" : "flex justify-end"}>
        <div className={"max-w-[80%] rounded-xl px-4 py-3 " + msgClass}>
          <div className="flex items-center gap-2 mb-1">
            {isGM && <Sparkles className="w-4 h-4 text-purple-400" />}
            <span className={"text-xs font-medium " + (isGM ? "text-purple-400" : "text-white/50")}>{msg.character_name || msg.user_name}</span>
          </div>
          <p className="text-white/90 whitespace-pre-wrap">{msg.content}</p>
        </div>
      </div>
    );
  }

  // Build player items without map
  const playerItems = [];
  for (let i = 0; i < session.players.length; i++) {
    const player = session.players[i];
    playerItems.push(
      <div key={player.character_id} className="flex items-center gap-2 p-2 bg-white/5 rounded-lg mb-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center text-xs text-white font-bold">{player.character_name[0]}</div>
        <div className="min-w-0 flex-1">
          <p className="text-white text-sm font-medium truncate">{player.character_name}</p>
          <p className="text-white/40 text-xs truncate">{player.character_race} {player.character_class}</p>
        </div>
        <div className="text-xs text-red-400">{player.current_hp}/{player.max_hp}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col" data-testid="game-session">
      <header className="bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/lobby" className="text-white/60 hover:text-white"><ArrowLeft className="w-5 h-5" /></Link>
            <div>
              <h1 className="font-cinzel text-lg font-bold text-white">{session.name}</h1>
              <p className="text-white/50 text-xs">{session.status === "active" ? "🟢 Active" : "🔵 Lobby"} • {session.players.length} players</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isHost && session.status === "lobby" && <Button size="sm" className="btn-primary" onClick={startGame}><Play className="w-4 h-4 mr-1" />Start</Button>}
            {isHost && session.status === "active" && <Button size="sm" variant="destructive" onClick={endGame}><Square className="w-4 h-4 mr-1" />End</Button>}
          </div>
        </div>
      </header>

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-12"><Sparkles className="w-12 h-12 text-white/20 mx-auto mb-4" /><p className="text-white/40">Send your first message to the Keeper...</p></div>
              ) : (
                messageItems
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
          <div className="p-4 border-t border-white/5">
            <div className="flex gap-2">
              <Input value={messageInput} onChange={(e) => setMessageInput(e.target.value)} placeholder="Describe your action..." className="bg-black/30 border-white/10 text-white" onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }} disabled={sending} />
              <Button className="btn-primary px-6" onClick={sendMessage} disabled={sending || !messageInput.trim()}>{sending ? "..." : <Send className="w-5 h-5" />}</Button>
            </div>
          </div>
        </div>

        <div className="w-72 border-l border-white/5 p-4 space-y-4 hidden lg:block">
          <Card className="bg-[#121212] border-white/5">
            <CardHeader className="py-3"><CardTitle className="text-sm text-white flex items-center gap-2"><Users className="w-4 h-4 text-blue-400" />Party ({session.players.length})</CardTitle></CardHeader>
            <CardContent className="pt-0">{playerItems}</CardContent>
          </Card>

          <Card className="bg-[#121212] border-white/5">
            <CardHeader className="py-3"><CardTitle className="text-sm text-white flex items-center gap-2"><Dice6 className="w-4 h-4 text-yellow-400" />Dice Roller</CardTitle></CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="flex gap-2">
                <select value={diceCount} onChange={(e) => setDiceCount(parseInt(e.target.value))} className="bg-black/30 border border-white/10 text-white rounded px-2 py-1 w-16">
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={4}>4</option>
                  <option value={5}>5</option>
                </select>
                <select value={selectedDice} onChange={(e) => setSelectedDice(e.target.value)} className="bg-black/30 border border-white/10 text-white rounded px-2 py-1 flex-1">
                  <option value="d4">d4</option>
                  <option value="d6">d6</option>
                  <option value="d8">d8</option>
                  <option value="d10">d10</option>
                  <option value="d12">d12</option>
                  <option value="d20">d20</option>
                  <option value="d100">d100</option>
                </select>
              </div>
              <Button className="w-full bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30" onClick={rollDice} disabled={rolling}>{rolling ? "Rolling..." : "Roll " + diceCount + selectedDice}</Button>
              {lastRoll && <div className="text-center p-3 bg-yellow-500/10 rounded-lg"><p className="text-yellow-400 text-2xl font-mono font-bold">{lastRoll.total}</p></div>}
            </CardContent>
          </Card>

          <Card className="bg-[#121212] border-white/5">
            <CardHeader className="py-3"><CardTitle className="text-sm text-white">Quick Actions</CardTitle></CardHeader>
            <CardContent className="pt-0 space-y-2">
              <Button variant="outline" size="sm" className="w-full border-white/10 text-white/70 justify-start" onClick={() => setMessageInput("I attack!")}><Sword className="w-4 h-4 mr-2 text-red-400" />Attack</Button>
              <Button variant="outline" size="sm" className="w-full border-white/10 text-white/70 justify-start" onClick={() => setMessageInput("I defend.")}><Shield className="w-4 h-4 mr-2 text-blue-400" />Defend</Button>
              <Button variant="outline" size="sm" className="w-full border-white/10 text-white/70 justify-start" onClick={() => setMessageInput("I look around.")}><RefreshCw className="w-4 h-4 mr-2 text-green-400" />Investigate</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default GameSession;
