import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { 
  ArrowLeft, Check, Crown, Shield, Sword, Sparkles, 
  ChevronRight, Flame
} from "lucide-react";

const SubscriptionPage = () => {
  const { user, token, refreshUser } = useAuth();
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

  const tierIcons = {
    free: Shield,
    adventurer: Sword,
    hero: Crown,
    legendary: Sparkles,
  };

  const tierColors = {
    free: "from-gray-700 to-gray-600",
    adventurer: "from-green-700 to-green-600",
    hero: "from-blue-700 to-blue-600",
    legendary: "from-yellow-700 to-yellow-600",
  };

  const tierBorders = {
    free: "border-gray-500/30",
    adventurer: "border-green-500/30",
    hero: "border-blue-500/30 ring-2 ring-blue-500/50",
    legendary: "border-yellow-500/30",
  };

  const tierFeatures = {
    free: [
      "1 Character",
      "5 AI Keeper interactions/day",
      "Solo play only",
      "Basic dice roller",
    ],
    adventurer: [
      "3 Characters",
      "100 AI Keeper interactions/day",
      "Join multiplayer games",
      "All dice types",
      "Character saving",
    ],
    hero: [
      "10 Characters",
      "Unlimited AI interactions",
      "Host & join games",
      "d100 dice",
      "Priority support",
      "Combat tracker",
    ],
    legendary: [
      "Unlimited Characters",
      "Unlimited AI interactions",
      "Host unlimited games",
      "Exclusive races",
      "Beta features",
      "Human Keeper tools",
      "Admin dashboard",
    ],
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
      {/* Header */}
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
          {Object.entries(tiers).map(([key, tier]) => {
            const Icon = tierIcons[key];
            const isCurrentTier = user?.subscription_tier === key;
            const canUpgrade = !isCurrentTier && tier.price > 0;
            
            return (
              <Card 
                key={key}
                className={`bg-[#121212] ${tierBorders[key]} transition-all ${
                  isCurrentTier ? "scale-105" : "hover:scale-102"
                }`}
                data-testid={`tier-card-${key}`}
              >
                {key === "hero" && (
                  <div className="bg-blue-500 text-white text-xs text-center py-1 font-medium">
                    MOST POPULAR
                  </div>
                )}
                <CardContent className="p-6">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${tierColors[key]} flex items-center justify-center mb-4`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  
                  <h3 className="font-cinzel text-xl font-bold text-white mb-1">{tier.name}</h3>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-white">
                      ${tier.price.toFixed(2)}
                    </span>
                    {tier.price > 0 && <span className="text-white/50">/month</span>}
                  </div>
                  
                  <ul className="space-y-3 mb-6">
                    {tierFeatures[key].map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <span className="text-white/70">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {isCurrentTier ? (
                    <Button 
                      className="w-full bg-white/10 text-white cursor-default" 
                      disabled
                    >
                      Current Plan
                    </Button>
                  ) : canUpgrade ? (
                    <Button 
                      className={`w-full ${key === "hero" ? "btn-primary" : "bg-white/10 hover:bg-white/20 text-white"}`}
                      onClick={() => handleSubscribe(key)}
                      disabled={checkingOut === key}
                      data-testid={`subscribe-${key}`}
                    >
                      {checkingOut === key ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          Upgrade
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button 
                      className="w-full bg-white/5 text-white/50 cursor-default" 
                      disabled
                    >
                      Free Forever
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-2xl mx-auto">
          <h2 className="font-cinzel text-2xl font-bold text-white text-center mb-8">Common Questions</h2>
          <div className="space-y-4">
            {[
              {
                q: "Can I cancel anytime?",
                a: "Yes! You can cancel your subscription at any time. You'll keep access until the end of your billing period.",
              },
              {
                q: "What happens to my characters if I downgrade?",
                a: "Your characters are safe! You just won't be able to create new ones beyond your tier's limit.",
              },
              {
                q: "Do I need to pay to play?",
                a: "No! The free tier lets you create a character and play solo adventures with 5 AI Keeper interactions per day.",
              },
            ].map((faq) => (
              <Card key={faq.q} className="bg-[#121212] border-white/5">
                <CardContent className="p-4">
                  <h4 className="text-white font-medium mb-2">{faq.q}</h4>
                  <p className="text-white/60 text-sm">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SubscriptionPage;
