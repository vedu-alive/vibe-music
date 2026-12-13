import { Logo } from "@/assets/Logo";

const EmptyState = () => {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="relative">
        <div className="absolute -inset-6 rounded-full bg-brand opacity-25 blur-2xl" aria-hidden />
        <Logo animated className="relative size-16" />
      </div>
      <div>
        <h3 className="heading-display text-xl font-semibold text-white">Your conversations</h3>
        <p className="mt-1 text-sm text-stone-400">Pick a friend to start chatting or jump on a video call.</p>
      </div>
    </div>
  );
};

export default EmptyState;
