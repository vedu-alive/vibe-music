import { setTokenGetter } from "@/lib/axios";
import { useAuthStore } from "@/store/useAuthStore";
import { useChatStore } from "@/store/useChatStore";
import { useAuth } from "@clerk/clerk-react";
import { Logo } from "@/assets/Logo";
import { useEffect, useState } from "react";

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { getToken, userId, isLoaded } = useAuth();
  const checkAdmin = useAuthStore((s) => s.checkAdmin);
  const resetAuth = useAuthStore((s) => s.reset);
  const initializeSocket = useChatStore((s) => s.initializeSocket);
  const disconnectSocket = useChatStore((s) => s.disconnectSocket);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded) return;
    setTokenGetter(userId ? () => getToken() : null);

    if (!userId) {
      resetAuth();
      disconnectSocket();
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      await checkAdmin();
      if (!cancelled) {
        initializeSocket(userId);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      disconnectSocket();
    };
  }, [isLoaded, userId, getToken, checkAdmin, resetAuth, initializeSocket, disconnectSocket]);

  if (loading)
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-5 bg-ink-950">
        <div className="relative">
          <div className="absolute -inset-6 animate-pulse rounded-full bg-brand opacity-30 blur-2xl" aria-hidden />
          <Logo animated className="relative size-14" />
        </div>
        <span className="sr-only">Loading</span>
      </div>
    );

  return <>{children}</>;
};

export default AuthProvider;
