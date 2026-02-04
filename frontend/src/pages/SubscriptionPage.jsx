import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { ArrowLeft, Check, Crown, Shield, Sword, Sparkles, ChevronRight } from "lucide-react";

const SubscriptionPage = () => {
  const { user, token } = useAuth();
  const [tiers, setTiers] = useState({});
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(null);

  useEffect(() => {
    fetchTiers();
  }, []);

  const fetchTiers = async () => {
    try {
      const response = await axios.get(`${API}/subscriptions/tiers`);
      setTiers(response.data.tiers);
    } catch (error) {
      console.error("Error fetching tiers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (tierKey) => {
    setCheckingOut(tierKey);
    try {
      const response = await axios.post(
        `${API}/checkout/subscription`,
        { tier: tierKey, origin_url: window.location.origin },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      window.location.href = response.data.url;
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to start checkout");
      setCheckingOut(null);
    }
  };

  const getIcon = (tier) => {
    const icons = { free: Shield, adventurer: Sword, hero: Crown, legendary: Sparkles };
    return icons[tier] || Shield;
  };

  const getGradient = (tier) => {
    const gradients = {
      free: "from-gray-700 to-gray-600",
      adventurer: "from-green-700 to-green-600",
      hero: "from-blue-700 to-blue-600",
      legendary: "from-yellow-700 to-yellow-600",
    };
    return gradients[tier] || "from-gray-700 to-gray-600";
  };

  const features = {
    free: ["1 Character", "5 AI Keeper interactions/day", "Solo play only"],
    adventurer: ["3 Characters", "100 AI Keeper interactions/day", "Join multiplayer games"],
    hero: ["10 Characters", "Unlimited AI interactions", "Host & join games", "d100 dice"],
    legendary: ["Unlimited Characters", "Unlimited AI interactions", "Host unlimited games", "Exclusive races"],
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="subscription-page">
      <header className="bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-white/60 hover:text-white" data-testid="back-to-dashboard">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-white/50">Current Plan:</span>
            <span className="text-white font-medium capitalize">{user?.subscription_tier}</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="font-cinzel text-4xl font-bold text-white mb-4">Choose Your Path</h1>
          <p className="text-white/60 max-w-xl mx-auto">
            Unlock more characters, unlimited AI Keeper interactions, and the ability to host your own adventures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <TierGrid 
            tiers={tiers} 
            user={user} 
            checkingOut={checkingOut} 
            getIcon={getIcon} 
            getGradient={getGradient} 
            features={features} 
            onSubscribe={handleSubscribe} 
          />
        </div>
      </main>
    </div>
  );
};

export default SubscriptionPage;

function TierGrid({ tiers, user, checkingOut, getGradient, features, onSubscribe }) {
  const elements = [];
  const entries = Object.entries(tiers);
  
  for (let i = 0; i < entries.length; i++) {
    const [key, tier] = entries[i];
    const isCurrentTier = user?.subscription_tier === key;
    const canUpgrade = !isCurrentTier && tier.price > 0;
    
    elements.push(
      <Card key={key} className="bg-[#121212] border-white/10" data-testid={"tier-card-" + key}>
        {key === "hero" && (
          <div className="bg-blue-500 text-white text-xs text-center py-1 font-medium">
            MOST POPULAR
          </div>
        )}
        <CardContent className="p-6">
          <TierIcon tierKey={key} getGradient={getGradient} />
          
          <h3 className="font-cinzel text-xl font-bold text-white mb-1">{tier.name}</h3>
          <div className="mb-4">
            <span className="text-3xl font-bold text-white">${tier.price.toFixed(2)}</span>
            {tier.price > 0 && <span className="text-white/50">/month</span>}
          </div>
          
          <FeatureList featureItems={features[key] || []} />
          
          {isCurrentTier ? (
            <Button className="w-full bg-white/10 text-white" disabled>
              Current Plan
            </Button>
          ) : canUpgrade ? (
            <Button 
              className={key === "hero" ? "w-full btn-primary" : "w-full bg-white/10 hover:bg-white/20 text-white"}
              onClick={() => onSubscribe(key)}
              disabled={checkingOut === key}
              data-testid={"subscribe-" + key}
            >
              {checkingOut === key ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="flex items-center justify-center">
                  Upgrade <ChevronRight className="w-4 h-4 ml-1" />
                </span>
              )}
            </Button>
          ) : (
            <Button className="w-full bg-white/5 text-white/50" disabled>
              Free Forever
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }
  return <>{elements}</>;
}

function TierIcon({ tierKey, getGradient }) {
  if (tierKey === "free") {
    return (
      <div className={"w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4 " + getGradient(tierKey)}>
        <Shield className="w-7 h-7 text-white" />
      </div>
    );
  }
  if (tierKey === "adventurer") {
    return (
      <div className={"w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4 " + getGradient(tierKey)}>
        <Sword className="w-7 h-7 text-white" />
      </div>
    );
  }
  if (tierKey === "hero") {
    return (
      <div className={"w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4 " + getGradient(tierKey)}>
        <Crown className="w-7 h-7 text-white" />
      </div>
    );
  }
  return (
    <div className={"w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4 " + getGradient(tierKey)}>
      <Sparkles className="w-7 h-7 text-white" />
    </div>
  );
}

function FeatureList({ featureItems }) {
  const elements = [];
  for (let i = 0; i < featureItems.length; i++) {
    elements.push(
      <li key={i} className="flex items-start gap-2 text-sm">
        <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
        <span className="text-white/70">{featureItems[i]}</span>
      </li>
    );
  }
  return <ul className="space-y-3 mb-6">{elements}</ul>;
}
