import { useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated && user) {
        // Redirect to lobby
        setLocation("/lobby");
      } else {
        // Redirect to login
        window.location.href = getLoginUrl();
        // After login, user will be redirected to /lobby by default
      }
    }
  }, [loading, isAuthenticated, user, setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50">
      <Loader2 className="animate-spin w-8 h-8 text-amber-900" />
    </div>
  );
}
