import React from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Sword, Shield, Sparkles, Users, Dice6, Crown, ChevronRight, Scroll, Flame, Moon, Star } from "lucide-react";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#050505] overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/50 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3" data-testid="logo">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-900 to-red-700 flex items-center justify-center">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <span className="font-cinzel text-xl font-bold tracking-wide text-white">DREKNOIR</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost" className="text-white/70 hover:text-white" data-testid="login-btn">Login</Button>
            </Link>
            <Link to="/register">
              <Button className="btn-primary px-6" data-testid="get-started-btn">Begin Your Journey</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: "url('https://images.pexels.com/photos/18940033/pexels-photo-18940033.jpeg')" }} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050505]/50 to-[#050505]" />
        
        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className="animate-fade-in-up">
            <p className="text-red-500 uppercase tracking-widest text-sm mb-4 font-medium">Release Your Boundaries</p>
            <h1 className="font-cinzel text-5xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              DREKNOIR
              <span className="block text-3xl sm:text-4xl lg:text-5xl mt-2 text-white/80">2.0</span>
            </h1>
            <p className="text-lg text-white/60 max-w-2xl mx-auto mb-8 leading-relaxed">
              Enter a world of dark fantasy where an AI Keeper guides your adventure. 
              Play as vampires, lycanthropes, dragons, and more in this immersive tabletop RPG experience.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg" className="btn-primary text-lg px-8 py-6 w-full sm:w-auto" data-testid="hero-cta">
                  <Sword className="w-5 h-5 mr-2" />Start Your Adventure
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/5 text-lg px-8 py-6 w-full sm:w-auto" data-testid="hero-login">
                  <Users className="w-5 h-5 mr-2" />Continue Journey
                </Button>
              </Link>
            </div>
          </div>
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <ChevronRight className="w-8 h-8 text-white/40 rotate-90" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">Forge Your Legend</h2>
            <p className="text-white/60 max-w-xl mx-auto">25 years of world-building. Infinite possibilities.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard icon={Sparkles} color="red" title="AI Keeper" desc="An intelligent Game Master powered by GPT-5.2 that narrates your story, controls NPCs, and creates dynamic encounters." />
            <FeatureCard icon={Moon} color="purple" title="20+ Unique Races" desc="Play as Carpathian vampires, Lycanthropes, Half-Dragons, Quicklings, and more supernatural beings." />
            <FeatureCard icon={Shield} color="blue" title="10 Classes + Prestige" desc="Master the Blade Dancer, Shadow Knight, Dungeon Keeper, and other powerful paths." />
            <FeatureCard icon={Users} color="green" title="Multiplayer Adventures" desc="Play solo or team up with friends. Real-time sessions with up to 8 players." />
            <FeatureCard icon={Dice6} color="yellow" title="Full Dice System" desc="Roll d4 through d100 with animated dice. Seven Stats including the unique LUCK stat." />
            <FeatureCard icon={Star} color="cyan" title="Safe for All Ages" desc="Age-separated realms ensure young adventurers play safely apart from adult content." />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 px-6 relative" id="pricing">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">Choose Your Path</h2>
            <p className="text-white/60 max-w-xl mx-auto">Start free, upgrade when you're ready for more power.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <PricingCard name="Free" price="$0" features="1 Character • 5 AI/day • Solo play" highlight={false} />
            <PricingCard name="Adventurer" price="$7.99/mo" features="3 Characters • 100 AI/day • Multiplayer" highlight={false} />
            <PricingCard name="Hero" price="$14.99/mo" features="10 Characters • Unlimited AI • Host games" highlight={true} />
            <PricingCard name="Legendary" price="$24.99/mo" features="Unlimited • Exclusive races • Beta features" highlight={false} />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 relative">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass rounded-2xl p-12">
            <Crown className="w-16 h-16 text-yellow-400 mx-auto mb-6" />
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">Your Legend Awaits</h2>
            <p className="text-white/60 mb-8">
              Join thousands of adventurers in the world of Dreknoir. Create your character, gather your party, and let the AI Keeper guide your epic journey.
            </p>
            <Link to="/register">
              <Button size="lg" className="btn-primary text-lg px-10 py-6" data-testid="final-cta">
                <Scroll className="w-5 h-5 mr-2" />Begin Your Story
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-red-500" />
            <span className="font-cinzel text-white">DREKNOIR</span>
            <span className="text-white/40 text-sm">© 2025</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-white/40">
            <span>25 Years of World-Building</span>
            <span>•</span>
            <span>Release Your Boundaries</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, color, title, desc }) => {
  const colors = {
    red: "bg-red-900/30 text-red-400",
    purple: "bg-purple-900/30 text-purple-400",
    blue: "bg-blue-900/30 text-blue-400",
    green: "bg-green-900/30 text-green-400",
    yellow: "bg-yellow-900/30 text-yellow-400",
    cyan: "bg-cyan-900/30 text-cyan-400",
  };
  return (
    <Card className="bg-[#121212] border-white/5 card-hover" data-testid={`feature-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-6">
        <div className={`w-12 h-12 rounded-lg ${colors[color]} flex items-center justify-center mb-4`}>
          <Icon className="w-6 h-6" />
        </div>
        <h3 className="font-cinzel text-xl font-bold text-white mb-2">{title}</h3>
        <p className="text-white/60 text-sm leading-relaxed">{desc}</p>
      </CardContent>
    </Card>
  );
};

const PricingCard = ({ name, price, features, highlight }) => (
  <Card className={`bg-[#121212] border-white/5 card-hover ${highlight ? 'ring-2 ring-red-500 relative' : ''}`} data-testid={`tier-${name.toLowerCase()}`}>
    {highlight && (
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-red-500 text-white text-xs px-3 py-1 rounded-full font-medium">POPULAR</div>
    )}
    <CardContent className="p-6 text-center">
      <h3 className="font-cinzel text-xl font-bold text-white mb-2">{name}</h3>
      <p className="text-3xl font-bold text-white mb-4">{price}</p>
      <p className="text-sm text-white/60 mb-6">{features}</p>
      <Link to="/register">
        <Button className={highlight ? 'btn-primary w-full' : 'w-full bg-white/5 hover:bg-white/10 text-white'}>
          {price === "$0" ? "Start Free" : "Subscribe"}
        </Button>
      </Link>
    </CardContent>
  </Card>
);

export default LandingPage;
