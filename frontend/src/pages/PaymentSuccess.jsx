import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth, API } from "../App";
import axios from "axios";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Check, Sparkles, AlertCircle } from "lucide-react";

const PaymentSuccess = ({ type }) => {
  const { token, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("loading");
  const [attempts, setAttempts] = useState(0);

  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      return;
    }

    let localAttempts = 0;
    
    const pollPaymentStatus = async () => {
      if (localAttempts >= 10) {
        setStatus("timeout");
        return;
      }

      try {
        const response = await axios.get(`${API}/checkout/status/${sessionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.payment_status === "paid" || response.data.status === "completed") {
          setStatus("success");
          await refreshUser();
        } else if (response.data.status === "expired") {
          setStatus("error");
        } else {
          localAttempts += 1;
          setAttempts(localAttempts);
          setTimeout(pollPaymentStatus, 2000);
        }
      } catch (error) {
        console.error("Error checking payment:", error);
        localAttempts += 1;
        setAttempts(localAttempts);
        setTimeout(pollPaymentStatus, 2000);
      }
    };

    pollPaymentStatus();
  }, [sessionId, token, refreshUser]);

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6" data-testid="payment-success">
      <Card className="bg-[#121212] border-white/10 max-w-md w-full">
        <CardContent className="p-8 text-center">
          {status === "loading" && (
            <>
              <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
              <h2 className="font-cinzel text-2xl font-bold text-white mb-2">Processing Payment</h2>
              <p className="text-white/60">Please wait while we confirm your purchase...</p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-green-400" />
              </div>
              <h2 className="font-cinzel text-2xl font-bold text-white mb-2">Payment Successful!</h2>
              <p className="text-white/60 mb-6">
                {type === "subscription" 
                  ? "Your subscription has been activated. Enjoy your new benefits!"
                  : "Your item has been added to your account."}
              </p>
              <div className="flex gap-3 justify-center">
                <Link to="/dashboard">
                  <Button className="btn-primary">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Go to Dashboard
                  </Button>
                </Link>
              </div>
            </>
          )}

          {(status === "error" || status === "timeout") && (
            <>
              <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-red-400" />
              </div>
              <h2 className="font-cinzel text-2xl font-bold text-white mb-2">
                {status === "timeout" ? "Verification Timeout" : "Payment Issue"}
              </h2>
              <p className="text-white/60 mb-6">
                {status === "timeout"
                  ? "We couldn't verify your payment. If charged, your purchase will be activated soon."
                  : "There was an issue with your payment. Please try again."}
              </p>
              <div className="flex gap-3 justify-center">
                <Link to="/dashboard">
                  <Button variant="outline" className="border-white/20 text-white">
                    Go to Dashboard
                  </Button>
                </Link>
                <Link to={type === "subscription" ? "/subscription" : "/store"}>
                  <Button className="btn-primary">
                    Try Again
                  </Button>
                </Link>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;
