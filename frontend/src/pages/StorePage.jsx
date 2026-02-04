import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { 
  ArrowLeft, ShoppingBag, Palette, Dice6, Map, 
  Check, Lock
} from "lucide-react";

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

  const categoryIcons = {
    cosmetic: Palette,
    content: Lock,
    campaign: Map,
  };

  const categoryColors = {
    cosmetic: "from-purple-700 to-purple-600",
    content: "from-red-700 to-red-600",
    campaign: "from-blue-700 to-blue-600",
  };

  const isOwned = (itemId) => user?.purchased_items?.includes(itemId);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const groupedItems = {
    cosmetic: items.filter(i => i.category === "cosmetic"),
    content: items.filter(i => i.category === "content"),
    campaign: items.filter(i => i.category === "campaign"),
  };

  return (
    <div className="min-h-screen bg-[#050505]" data-testid="store-page">
      {/* Header */}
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

        {/* Cosmetics */}
        <section className="mb-12">
          <h2 className="font-cinzel text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Palette className="w-6 h-6 text-purple-400" />
            Cosmetics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupedItems.cosmetic.map((item) => {
              const owned = isOwned(item.item_id);
              return (
                <Card key={item.item_id} className="bg-[#121212] border-white/5 card-hover" data-testid={`item-${item.item_id}`}>
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${categoryColors.cosmetic} flex items-center justify-center mb-4`}>
                      {item.item_id.includes("dice") ? <Dice6 className="w-6 h-6 text-white" /> : <Palette className="w-6 h-6 text-white" />}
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
            })}
          </div>
        </section>

        {/* Content Unlocks */}
        <section className="mb-12">
          <h2 className="font-cinzel text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Lock className="w-6 h-6 text-red-400" />
            Exclusive Content
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupedItems.content.map((item) => {
              const owned = isOwned(item.item_id);
              return (
                <Card key={item.item_id} className="bg-[#121212] border-white/5 card-hover" data-testid={`item-${item.item_id}`}>
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${categoryColors.content} flex items-center justify-center mb-4`}>
                      <Lock className="w-6 h-6 text-white" />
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
                            "Unlock"
                          )}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Campaigns */}
        <section>
          <h2 className="font-cinzel text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Map className="w-6 h-6 text-blue-400" />
            Campaign Modules
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groupedItems.campaign.map((item) => {
              const owned = isOwned(item.item_id);
              return (
                <Card key={item.item_id} className="bg-[#121212] border-white/5 card-hover" data-testid={`item-${item.item_id}`}>
                  <CardContent className="p-6 flex gap-6">
                    <div className={`w-20 h-20 rounded-lg bg-gradient-to-br ${categoryColors.campaign} flex items-center justify-center flex-shrink-0`}>
                      <Map className="w-10 h-10 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-cinzel text-xl font-bold text-white mb-1">{item.name}</h3>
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
                              "Purchase"
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};

export default StorePage;
