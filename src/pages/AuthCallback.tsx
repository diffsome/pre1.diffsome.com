import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/core/providers/AuthProvider";
import { useToast } from "@/core/hooks/use-toast";
import { diffsome } from "@/core/lib/diffsome";
import { Loader2 } from "lucide-react";

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const { handleSocialCallback } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const processCallback = async () => {
      const token = searchParams.get("token");
      const error = searchParams.get("error");

      if (error) {
        toast({
          title: "Login Cancelled",
          description: "Social login was cancelled.",
          variant: "destructive",
        });
        navigate("/login");
        return;
      }

      if (!token) {
        toast({
          title: "Error",
          description: "Authentication token not found.",
          variant: "destructive",
        });
        navigate("/login");
        return;
      }

      try {
        // Set token first to authenticate the me() request
        diffsome.auth.setToken(token);
        const user = await diffsome.auth.me();

        handleSocialCallback(token, user);

        toast({
          title: "Login Successful",
          description: "Welcome!",
        });
        navigate("/");
      } catch (err) {
        toast({
          title: "Login Failed",
          description: "Social login failed. Please try again.",
          variant: "destructive",
        });
        navigate("/login");
      }

      setIsProcessing(false);
    };

    processCallback();
  }, [searchParams, handleSocialCallback, navigate, toast]);

  if (!isProcessing) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
        <p className="text-muted-foreground">Processing login...</p>
      </div>
    </div>
  );
};

export default AuthCallback;
