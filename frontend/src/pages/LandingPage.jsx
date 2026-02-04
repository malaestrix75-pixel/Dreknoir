import React from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Sword, Shield, Sparkles, Users, Dice6, Crown, ChevronRight, Scroll, Flame, Moon, Star } from "lucide-react";

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050505] overflow-hidden">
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

      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">Forge Your Legend</h2>
            <p className="text-white/60 max-w-xl mx-auto">25 years of world-building. Infinite possibilities.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-[#121212] border-white/5 card-hover">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-red-900/30 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-red-400" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white mb-2">AI Keeper</h3>
                <p className="text-white/60 text-sm">An intelligent Game Master powered by GPT-5.2 that narrates your story and controls NPCs.</p>
              </CardContent>
            </Card>
            
            <Card className="bg-[#121212] border-white/5 card-hover">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-purple-900/30 flex items-center justify-center mb-4">
                  <Moon className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white mb-2">20+ Unique Races</h3>
                <p className="text-white/60 text-sm">Play as Carpathian vampires, Lycanthropes, Half-Dragons, and more supernatural beings.</p>
              </CardContent>
            </Card>
            
            <Card className="bg-[#121212] border-white/5 card-hover">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-blue-900/30 flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white mb-2">10 Classes + Prestige</h3>
                <p className="text-white/60 text-sm">Master the Blade Dancer, Shadow Knight, Dungeon Keeper, and other powerful paths.</p>
              </CardContent>
            </Card>
            
            <Card className="bg-[#121212] border-white/5 card-hover">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-green-900/30 flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-green-400" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white mb-2">Multiplayer Adventures</h3>
                <p className="text-white/60 text-sm">Play solo or team up with friends. Real-time sessions with up to 8 players.</p>
              </CardContent>
            </Card>
            
            <Card className="bg-[#121212] border-white/5 card-hover">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-yellow-900/30 flex items-center justify-center mb-4">
                  <Dice6 className="w-6 h-6 text-yellow-400" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white mb-2">Full Dice System</h3>
                <p className="text-white/60 text-sm">Roll d4 through d100 with animated dice. Seven Stats including the unique LUCK stat.</p>
              </CardContent>
            </Card>
            
            <Card className="bg-[#121212] border-white/5 card-hover">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-cyan-900/30 flex items-center justify-center mb-4">
                  <Star className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="font-cinzel text-xl font-bold text-white mb-2">Safe for All Ages</h3>
                <p className="text-white/60 text-sm">Age-separated realms ensure young adventurers play safely apart from adult content.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-24 px-6 relative" id="pricing">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">Choose Your Path</h2>
            <p className="text-white/60 max-w-xl mx-auto">Start free, upgrade when you&apos;re ready.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-[#121212] border-white/5 card-hover">
              <CardContent className="p-6 text-center">
                <h3 className="font-cinzel text-xl font-bold text-white mb-2">Free</h3>
                <p className="text-3xl font-bold text-white mb-4">$0</p>
                <p className="text-sm text-white/60 mb-6">1 Character • 5 AI/day • Solo play</p>
                <Link to="/register"><Button className="w-full bg-white/5 hover:bg-white/10 text-white">Start Free</Button></Link>
              </CardContent>
            </Card>
            
            <Card className="bg-[#121212] border-white/5 card-hover">
              <CardContent className="p-6 text-center">
                <h3 className="font-cinzel text-xl font-bold text-white mb-2">Adventurer</h3>
                <p className="text-3xl font-bold text-white mb-4">$7.99/mo</p>
                <p className="text-sm text-white/60 mb-6">3 Characters • 100 AI/day • Multiplayer</p>
                <Link to="/register"><Button className="w-full bg-white/5 hover:bg-white/10 text-white">Subscribe</Button></Link>
              </CardContent>
            </Card>
            
            <Card className="bg-[#121212] border-white/5 card-hover ring-2 ring-red-500 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-red-500 text-white text-xs px-3 py-1 rounded-full font-medium">POPULAR</div>
              <CardContent className="p-6 text-center">
                <h3 className="font-cinzel text-xl font-bold text-white mb-2">Hero</h3>
                <p className="text-3xl font-bold text-white mb-4">$14.99/mo</p>
                <p className="text-sm text-white/60 mb-6">10 Characters • Unlimited AI • Host games</p>
                <Link to="/register"><Button className="btn-primary w-full">Subscribe</Button></Link>
              </CardContent>
            </Card>
            
            <Card className="bg-[#121212] border-white/5 card-hover">
              <CardContent className="p-6 text-center">
                <h3 className="font-cinzel text-xl font-bold text-white mb-2">Legendary</h3>
                <p className="text-3xl font-bold text-white mb-4">$24.99/mo</p>
                <p className="text-sm text-white/60 mb-6">Unlimited • Exclusive races • Beta features</p>
                <Link to="/register"><Button className="w-full bg-white/5 hover:bg-white/10 text-white">Subscribe</Button></Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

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

      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-red-500" />
            <span className="font-cinzel text-white">DREKNOIR</span>
            <span className="text-white/40 text-sm">© 2025</span>
          </div>
          <div className="text-sm text-white/40">25 Years of World-Building • Release Your Boundaries</div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
