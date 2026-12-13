import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";
import { LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";
import SignInOAuthButton from "./SignInOAuthButton";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

type Props = {
  title?: string;
  className?: string;
  /** float over a hero image without its own background */
  transparent?: boolean;
};

const Topbar = ({ title, className, transparent = false }: Props) => {
  const { isAdmin } = useAuthStore();
  return (
    <header
      className={cn(
        "top-0 z-20 flex items-center justify-between gap-4 px-5 py-3",
        transparent
          ? "absolute inset-x-0"
          : "sticky border-b border-white/[0.05] bg-ink-950/40 backdrop-blur-xl",
        className
      )}
    >
      <div className="min-w-0 truncate text-sm font-medium text-stone-400">{title}</div>
      <div className="flex items-center gap-3">
        {isAdmin && (
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-stone-200 transition-colors hover:border-saffron-400/40 hover:bg-white/[0.08] hover:text-white"
          >
            <LayoutDashboard className="size-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
        )}
        <SignedOut>
          <SignInOAuthButton />
        </SignedOut>
        <SignedIn>
          <UserButton appearance={{ elements: { avatarBox: "size-9 ring-2 ring-white/10" } }} />
        </SignedIn>
      </div>
    </header>
  );
};

export default Topbar;
