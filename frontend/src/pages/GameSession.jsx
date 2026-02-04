import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { ScrollArea } from "../components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { 
  ArrowLeft, Send, Dice1, Dice2, Dice3, Dice4, Dice5, Dice6,
  Users, Play, Square, Sparkles, Sword, Shield, RefreshCw
} from "lucide-react";

const DICE_TYPES = ["d4", "d6", "d8", "d10", "d12", "d20", "d100"];

const GameSession = () => {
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
    
    // Poll for new messages every 3 seconds
    pollingRef.current = setInterval(() => {
      fetchMessages();
    }, 3000);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [sessionId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchSession = async () => {
    try {
      const response = await axios.get(`${API}/sessions/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSession(response.data);
    } catch (error) {
      console.error("Error fetching session:", error);
      if (error.response?.status === 403 || error.response?.status === 404) {
        navigate("/lobby");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`${API}/sessions/${sessionId}/messages?limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(response.data.messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const sendMessage = async () => {
    if (!messageInput.trim() || sending) return;

    setSending(true);
    try {
      await axios.post(
        `${API}/sessions/${sessionId}/message`,
        { message: messageInput, action_type: "chat" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessageInput("");
      await fetchMessages();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const rollDice = async () => {
    setRolling(true);
    try {
      const response = await axios.post(
        `${API}/dice/roll`,
        { dice_type: selectedDice, count: diceCount, modifier: 0 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLastRoll(response.data);
      
      // Send roll to chat
      const rollMessage = `🎲 Rolled ${diceCount}${selectedDice}: [${response.data.results.join(", ")}] = ${response.data.total}`;
      await axios.post(
        `${API}/sessions/${sessionId}/message`,
        { message: rollMessage, action_type: "dice_roll" },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchMessages();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to roll dice");
    } finally {
      setRolling(false);
    }
  };

  const startGame = async () => {
    try {
      await axios.post(`${API}/sessions/${sessionId}/start`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchSession();
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to start game");
    }
  };

  const endGame = async () => {
    if (!confirm("Are you sure you want to end this adventure? All players will be released.")) return;
    
    try {
      await axios.post(`${API}/sessions/${sessionId}/end`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate("/lobby");
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to end game");
    }
  };

  const isHost = session?.host_user_id === user?.user_id;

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
        <div className="text-center">
          <p className="text-white/60 mb-4">Session not found</p>
          <Link to="/lobby">
            <Button className="btn-primary">Back to Lobby</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col" data-testid="game-session">
      {/* Header */}
      <header className="bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/lobby" className="text-white/60 hover:text-white" data-testid="back-to-lobby">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-cinzel text-lg font-bold text-white">{session.name}</h1>
              <p className="text-white/50 text-xs">
                {session.status === "active" ? "🟢 In Progress" : "🔵 Lobby"} • {session.players.length}/{session.max_players} players
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isHost && session.status === "lobby" && (
              <Button size="sm" className="btn-primary" onClick={startGame} data-testid="start-game">
                <Play className="w-4 h-4 mr-1" />
                Start
              </Button>
            )}
            {isHost && session.status === "active" && (
              <Button size="sm" variant="destructive" onClick={endGame} data-testid="end-game">
                <Square className="w-4 h-4 mr-1" />
                End
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex max-w-7xl mx-auto w-full">
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Messages */}
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <Sparkles className="w-12 h-12 text-white/20 mx-auto mb-4" />
                  <p className="text-white/40">The adventure awaits. Send your first message to the Keeper...</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.msg_id}
                    className={`flex ${msg.is_gm ? "justify-start" : "justify-end"}`}
                    data-testid={`message-${msg.msg_id}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-xl px-4 py-3 ${
                        msg.is_gm
                          ? "bg-gradient-to-br from-purple-900/40 to-purple-900/20 border border-purple-500/20"
                          : msg.action_type === "dice_roll"
                          ? "bg-gradient-to-br from-yellow-900/40 to-yellow-900/20 border border-yellow-500/20"
                          : "bg-white/5 border border-white/10"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {msg.is_gm && <Sparkles className="w-4 h-4 text-purple-400" />}
                        <span className={`text-xs font-medium ${msg.is_gm ? "text-purple-400" : "text-white/50"}`}>
                          {msg.character_name || msg.user_name}
                        </span>
                      </div>
                      <p className="text-white/90 whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="p-4 border-t border-white/5">
            <div className="flex gap-2">
              <Input
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder={session.status === "active" ? "Describe your action..." : "Chat with other players..."}
                className="bg-black/30 border-white/10 text-white placeholder:text-white/30"
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                disabled={sending}
                data-testid="message-input"
              />
              <Button 
                className="btn-primary px-6" 
                onClick={sendMessage} 
                disabled={sending || !messageInput.trim()}
                data-testid="send-message"
              >
                {sending ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-72 border-l border-white/5 p-4 space-y-4 hidden lg:block">
          {/* Players */}
          <Card className="bg-[#121212] border-white/5">
            <CardHeader className="py-3">
              <CardTitle className="text-sm text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-400" />
                Party ({session.players.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                {session.players.map((player) => (
                  <div key={player.character_id} className="flex items-center gap-2 p-2 bg-white/5 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center text-xs text-white font-bold">
                      {player.character_name[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-white text-sm font-medium truncate">{player.character_name}</p>
                      <p className="text-white/40 text-xs truncate">
                        {player.character_race} {player.character_class}
                      </p>
                    </div>
                    <div className="text-xs text-red-400">
                      {player.current_hp}/{player.max_hp}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Dice Roller */}
          <Card className="bg-[#121212] border-white/5">
            <CardHeader className="py-3">
              <CardTitle className="text-sm text-white flex items-center gap-2">
                <Dice6 className="w-4 h-4 text-yellow-400" />
                Dice Roller
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="flex gap-2">
                <Select value={String(diceCount)} onValueChange={(v) => setDiceCount(parseInt(v))}>
                  <SelectTrigger className="bg-black/30 border-white/10 text-white w-16" data-testid="dice-count">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1a] border-white/10">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedDice} onValueChange={setSelectedDice}>
                  <SelectTrigger className="bg-black/30 border-white/10 text-white flex-1" data-testid="dice-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1a] border-white/10">
                    {DICE_TYPES.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                className="w-full bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30" 
                onClick={rollDice}
                disabled={rolling}
                data-testid="roll-dice"
              >
                {rolling ? (
                  <div className="w-5 h-5 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Dice6 className="w-4 h-4 mr-2 animate-bounce" />
                    Roll {diceCount}{selectedDice}
                  </>
                )}
              </Button>
              {lastRoll && (
                <div className="text-center p-3 bg-yellow-500/10 rounded-lg">
                  <p className="text-yellow-400 text-2xl font-mono font-bold">{lastRoll.total}</p>
                  <p className="text-white/40 text-xs">[{lastRoll.results.join(", ")}]</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="bg-[#121212] border-white/5">
            <CardHeader className="py-3">
              <CardTitle className="text-sm text-white">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full border-white/10 text-white/70 justify-start"
                onClick={() => setMessageInput("I attack with my weapon!")}
              >
                <Sword className="w-4 h-4 mr-2 text-red-400" />
                Attack
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full border-white/10 text-white/70 justify-start"
                onClick={() => setMessageInput("I defend and raise my guard.")}
              >
                <Shield className="w-4 h-4 mr-2 text-blue-400" />
                Defend
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full border-white/10 text-white/70 justify-start"
                onClick={() => setMessageInput("I look around and examine my surroundings.")}
              >
                <RefreshCw className="w-4 h-4 mr-2 text-green-400" />
                Investigate
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default GameSession;
