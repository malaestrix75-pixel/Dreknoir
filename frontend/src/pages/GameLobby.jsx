import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Switch } from "../components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { 
  ArrowLeft, Plus, Users, Lock, Globe, Flame, 
  Crown, ChevronRight, Sparkles, RefreshCw
} from "lucide-react";

const GameLobby = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [joinDialogOpen, setJoinDialogOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [selectedCharacter, setSelectedCharacter] = useState("");
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);

  const [newSession, setNewSession] = useState({
    name: "",
    description: "",
    max_players: 6,
    is_private: false,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sessionsRes, charsRes] = await Promise.all([
        axios.get(`${API}/sessions`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/characters`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setSessions(sessionsRes.data.sessions);
      setCharacters(charsRes.data.characters);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async () => {
    if (!newSession.name.trim()) return;
    
    setCreating(true);
    try {
      const response = await axios.post(`${API}/sessions`, newSession, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCreateDialogOpen(false);
      navigate(`/game/${response.data.session_id}`);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to create session");
    } finally {
      setCreating(false);
    }
  };

  const handleJoinSession = async () => {
    if (!selectedSession || !selectedCharacter) return;
    
    setJoining(true);
    try {
      await axios.post(
        `${API}/sessions/${selectedSession.session_id}/join?character_id=${selectedCharacter}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setJoinDialogOpen(false);
      navigate(`/game/${selectedSession.session_id}`);
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to join session");
    } finally {
      setJoining(false);
    }
  };

  const availableCharacters = characters.filter(c => !c.active_adventure_id);
  const canHost = ["hero", "legendary"].includes(user?.subscription_tier);
  const canJoin = user?.subscription_tier !== "free" || sessions.length === 0;

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="game-lobby">
      {/* Header */}
      <header className="bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-white/60 hover:text-white" data-testid="back-to-dashboard">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={fetchData} className="text-white/60" data-testid="refresh-btn">
              <RefreshCw className="w-4 h-4" />
            </Button>
            {canHost ? (
              <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="btn-primary" data-testid="create-session-btn">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Game
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-[#121212] border-white/10">
                  <DialogHeader>
                    <DialogTitle className="font-cinzel text-xl text-white">Create New Adventure</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div>
                      <Label className="text-white/70">Adventure Name</Label>
                      <Input
                        value={newSession.name}
                        onChange={(e) => setNewSession({ ...newSession, name: e.target.value })}
                        placeholder="The Dark Descent"
                        className="bg-black/30 border-white/10 text-white mt-1"
                        data-testid="session-name-input"
                      />
                    </div>
                    <div>
                      <Label className="text-white/70">Description</Label>
                      <Textarea
                        value={newSession.description}
                        onChange={(e) => setNewSession({ ...newSession, description: e.target.value })}
                        placeholder="A brief description of your adventure..."
                        className="bg-black/30 border-white/10 text-white mt-1"
                        data-testid="session-desc-input"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-white/70">Max Players</Label>
                        <Select
                          value={String(newSession.max_players)}
                          onValueChange={(v) => setNewSession({ ...newSession, max_players: parseInt(v) })}
                        >
                          <SelectTrigger className="bg-black/30 border-white/10 text-white w-24 mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#1a1a1a] border-white/10">
                            <MaxPlayersOptions />
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center gap-3">
                        <Label className="text-white/70">Private</Label>
                        <Switch
                          checked={newSession.is_private}
                          onCheckedChange={(c) => setNewSession({ ...newSession, is_private: c })}
                          data-testid="private-toggle"
                        />
                      </div>
                    </div>
                    <Button 
                      className="w-full btn-primary" 
                      onClick={handleCreateSession}
                      disabled={creating || !newSession.name.trim()}
                      data-testid="confirm-create-session"
                    >
                      {creating ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Start Adventure
                        </>
                      )}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            ) : (
              <Link to="/subscription">
                <Button className="btn-primary" data-testid="upgrade-to-host">
                  <Crown className="w-4 h-4 mr-2" />
                  Upgrade to Host
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="font-cinzel text-3xl font-bold text-white mb-2">Game Lobby</h1>
          <p className="text-white/60">
            {user?.age_group === "adult" ? "Adult Realm" : "Young Adventurer"} • 
            {sessions.length} Open Adventure{sessions.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Join Dialog */}
        <Dialog open={joinDialogOpen} onOpenChange={setJoinDialogOpen}>
          <DialogContent className="bg-[#121212] border-white/10">
            <DialogHeader>
              <DialogTitle className="font-cinzel text-xl text-white">
                Join: {selectedSession?.name}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <Label className="text-white/70">Select Character</Label>
                <Select value={selectedCharacter} onValueChange={setSelectedCharacter}>
                  <SelectTrigger className="bg-black/30 border-white/10 text-white mt-1" data-testid="select-character">
                    <SelectValue placeholder="Choose a character" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1a] border-white/10">
                    <CharacterOptions characters={availableCharacters} />
                  </SelectContent>
                </Select>
                {availableCharacters.length === 0 && (
                  <p className="text-amber-400 text-sm mt-2">
                    All your characters are in active adventures. Create a new one or complete an existing adventure.
                  </p>
                )}
              </div>
              <Button
                className="w-full btn-primary"
                onClick={handleJoinSession}
                disabled={joining || !selectedCharacter}
                data-testid="confirm-join-session"
              >
                {joining ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Join Adventure"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : sessions.length === 0 ? (
          <Card className="bg-[#121212] border-white/5">
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 text-white/20 mx-auto mb-4" />
              <h3 className="font-cinzel text-xl text-white mb-2">No Open Adventures</h3>
              <p className="text-white/50 mb-6">
                {canHost 
                  ? "Be the first to create an adventure!" 
                  : "Wait for someone to host, or upgrade to Hero to create your own."}
              </p>
              {canHost && (
                <Button className="btn-primary" onClick={() => setCreateDialogOpen(true)} data-testid="create-first-session">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Adventure
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SessionGrid sessions={sessions} canJoin={canJoin} onJoin={(session) => { setSelectedSession(session); setJoinDialogOpen(true); }} />
          </div>
        )}
      </main>
    </div>
  );
};

export default GameLobby;

function MaxPlayersOptions() {
  const nums = [2, 3, 4, 5, 6, 7, 8];
  const elements = [];
  for (let i = 0; i < nums.length; i++) {
    elements.push(<SelectItem key={nums[i]} value={String(nums[i])}>{nums[i]}</SelectItem>);
  }
  return <>{elements}</>;
}

function CharacterOptions({ characters }) {
  const elements = [];
  for (let i = 0; i < characters.length; i++) {
    const char = characters[i];
    elements.push(
      <SelectItem key={char.character_id} value={char.character_id}>
        {char.name} (Lvl {char.level} {char.character_class})
      </SelectItem>
    );
  }
  return <>{elements}</>;
}

function SessionGrid({ sessions, canJoin, onJoin }) {
  const elements = [];
  for (let i = 0; i < sessions.length; i++) {
    const session = sessions[i];
    elements.push(
      <Card key={session.session_id} className="bg-[#121212] border-white/5 card-hover" data-testid={"session-" + session.session_id}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-cinzel text-xl font-bold text-white flex items-center gap-2">
                {session.is_private ? <Lock className="w-4 h-4 text-amber-400" /> : <Globe className="w-4 h-4 text-green-400" />}
                {session.name}
              </h3>
              <p className="text-white/50 text-sm">Hosted by {session.host_name}</p>
            </div>
            <span className={session.status === "active" ? "px-2 py-1 rounded-full text-xs bg-green-500/20 text-green-400" : "px-2 py-1 rounded-full text-xs bg-blue-500/20 text-blue-400"}>
              {session.status === "active" ? "In Progress" : "Lobby"}
            </span>
          </div>
          {session.description && (
            <p className="text-white/60 text-sm mb-4 line-clamp-2">{session.description}</p>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/50 text-sm">
              <Users className="w-4 h-4" />
              {session.players.length} / {session.max_players} players
            </div>
            <Button
              size="sm"
              className="btn-primary"
              onClick={() => onJoin(session)}
              disabled={!canJoin || session.players.length >= session.max_players}
              data-testid={"join-session-" + session.session_id}
            >
              Join
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }
  return <>{elements}</>;
}
