import { Logo } from "@/assets/Logo";
import { axiosInstance } from "@/lib/axios";
import { useUser } from "@clerk/clerk-react";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const AuthCallback = () => {
  const { isLoaded, user } = useUser();
  const navigate = useNavigate();
  const syncAttempted = useRef(false);

  useEffect(() => {
    const syncUser = async () => {
      if (!isLoaded || !user || syncAttempted.current) return;
      try {
        syncAttempted.current = true;
        const { firstName, lastName, imageUrl } = user;
        await axiosInstance.post("/auth/callback", { firstName, lastName, imageUrl });
      } catch (error) {
        console.error(error);
      } finally {
        navigate("/");
      }
    };
    syncUser();
  }, [isLoaded, user, navigate]);

  return (
    <div className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-ink-950">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute left-1/2 top-1/2 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-saffron-500/15 blur-[120px] animate-aurora" />
      </div>
      <div className="glass relative flex w-[90%] max-w-sm flex-col items-center gap-5 rounded-3xl px-8 py-10 text-center animate-fade-up">
        <Logo animated className="size-16" />
        <div>
          <h3 className="heading-display text-2xl font-semibold text-white">Tuning in…</h3>
          <p className="mt-1 text-sm text-stone-400">Signing you in, just a moment.</p>
        </div>
        <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-brand" />
        </div>
      </div>
    </div>
  );
};

export default AuthCallback;
