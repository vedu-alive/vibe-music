import { ArrowLeft, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Logo } from "@/assets/Logo";

export default function Error404() {
  const navigate = useNavigate();

  return (
    <div className="flex h-full items-center justify-center p-6">
      <div className="space-y-8 text-center animate-fade-up">
        <div className="relative mx-auto w-fit">
          <div className="absolute -inset-8 rounded-full bg-brand opacity-25 blur-3xl" aria-hidden />
          <Logo className="relative size-20 -rotate-6" />
        </div>
        <div className="space-y-3">
          <h1 className="heading-display text-8xl font-semibold text-gradient">404</h1>
          <h2 className="heading-display text-2xl font-semibold text-white">This track skipped a beat</h2>
          <p className="mx-auto max-w-md text-stone-400">
            Looks like this page got lost in the shuffle. Let's get you back to the music.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-6 text-sm font-semibold text-white transition-colors hover:bg-white/[0.1] sm:w-auto"
          >
            <ArrowLeft className="size-4" /> Go back
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="btn-brand inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-6 text-sm sm:w-auto"
          >
            <Home className="size-4" /> Back to home
          </button>
        </div>
      </div>
    </div>
  );
}
