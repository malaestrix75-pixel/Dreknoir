import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { ArrowLeft, ShoppingBag, Palette, Dice6, Map, Check, Lock } from "lucide-react";

const StorePage = () => {
  const { user, token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(null);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await axios.get(`${API}/store/items`);
      setItems(response.data.items);
    } catch (error) {
      console.error("Error fetching items:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (itemId) => {
    setPurchasing(itemId);
    try {
      const response = await axios.post(
        `${API}/checkout/store`,
        { item_id: itemId, origin_url: window.location.origin },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      window.location.href = response.data.url;
    } catch (error) {
      alert(error.response?.data?.detail || "Failed to start checkout");
      setPurchasing(null);
    }
  };

  const isOwned = (itemId) => user?.purchased_items?.includes(itemId);

  const getIcon = (item) => {
    if (item.category === "campaign") return Map;
    if (item.category === "content") return Lock;
    if (item.item_id.includes("dice")) return Dice6;
    return Palette;
  };

  const getGradient = (category) => {
    if (category === "campaign") return "from-blue-700 to-blue-600";
    if (category === "content") return "from-red-700 to-red-600";
    return "from-purple-700 to-purple-600";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const cosmetics = items.filter(i => i.category === "cosmetic");
  const content = items.filter(i => i.category === "content");
  const campaigns = items.filter(i => i.category === "campaign");

  const renderItem = (item) => {
    const owned = isOwned(item.item_id);
    const Icon = getIcon(item);
    
    return (
      <Card key={item.item_id} className="bg-[#121212] border-white/5 card-hover" data-testid={`item-${item.item_id}`}>
        <CardContent className="p-6">
          <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getGradient(item.category)} flex items-center justify-center mb-4`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-cinzel text-lg font-bold text-white mb-1">{item.name}</h3>
          <p className="text-white/50 text-sm mb-4">{item.description}</p>
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-white">${item.price.toFixed(2)}</span>
            {owned ? (
              <Button disabled className="bg-green-500/20 text-green-400">
                <Check className="w-4 h-4 mr-1" />
                Owned
              </Button>
            ) : (
              <Button 
                className="btn-primary"
                onClick={() => handlePurchase(item.item_id)}
                disabled={purchasing === item.item_id}
                data-testid={`buy-${item.item_id}`}
              >
                {purchasing === item.item_id ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Buy Now"
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="store-page">
      <header className="bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-white/60 hover:text-white" data-testid="back-to-dashboard">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="flex items-center gap-2 text-sm">
            <ShoppingBag className="w-4 h-4 text-yellow-400" />
            <span className="text-white/50">Items Owned:</span>
            <span className="text-white font-medium">{user?.purchased_items?.length || 0}</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="font-cinzel text-4xl font-bold text-white mb-4">Dreknoir Store</h1>
          <p className="text-white/60 max-w-xl mx-auto">
            Enhance your adventure with cosmetics, exclusive content, and campaign modules.
          </p>
        </div>

        <section className="mb-12">
          <h2 className="font-cinzel text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Palette className="w-6 h-6 text-purple-400" />
            Cosmetics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ItemGrid items={cosmetics} purchasing={purchasing} isOwned={isOwned} getIcon={getIcon} getGradient={getGradient} onPurchase={handlePurchase} />
          </div>
        </section>

        <section className="mb-12">
          <h2 className="font-cinzel text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Lock className="w-6 h-6 text-red-400" />
            Exclusive Content
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ItemGrid items={content} purchasing={purchasing} isOwned={isOwned} getIcon={getIcon} getGradient={getGradient} onPurchase={handlePurchase} />
          </div>
        </section>

        <section>
          <h2 className="font-cinzel text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Map className="w-6 h-6 text-blue-400" />
            Campaign Modules
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ItemGrid items={campaigns} purchasing={purchasing} isOwned={isOwned} getIcon={getIcon} getGradient={getGradient} onPurchase={handlePurchase} />
          </div>
        </section>
      </main>
    </div>
  );
};

export default StorePage;

function ItemGrid({ items, purchasing, isOwned, getIcon, getGradient, onPurchase }) {
  const elements = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const owned = isOwned(item.item_id);
    const Icon = getIcon(item);
    
    elements.push(
      <Card key={item.item_id} className="bg-[#121212] border-white/5 card-hover" data-testid={"item-" + item.item_id}>
        <CardContent className="p-6">
          <div className={"w-12 h-12 rounded-lg bg-gradient-to-br flex items-center justify-center mb-4 " + getGradient(item.category)}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-cinzel text-lg font-bold text-white mb-1">{item.name}</h3>
          <p className="text-white/50 text-sm mb-4">{item.description}</p>
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-white">${item.price.toFixed(2)}</span>
            {owned ? (
              <Button disabled className="bg-green-500/20 text-green-400">
                <Check className="w-4 h-4 mr-1" />
                Owned
              </Button>
            ) : (
              <Button 
                className="btn-primary"
                onClick={() => onPurchase(item.item_id)}
                disabled={purchasing === item.item_id}
                data-testid={"buy-" + item.item_id}
              >
                {purchasing === item.item_id ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Buy Now"
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }
  return <>{elements}</>;
}
