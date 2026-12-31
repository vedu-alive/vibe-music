import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";
import { LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";
import SignInOAuthButton from "./SignInOAuthButton";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import { Logo, Wordmark } from "@/assets/Logo";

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
        "top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 md:px-5",
        transparent
          ? "absolute inset-x-0"
          : "sticky border-b border-white/[0.05] bg-ink-950/40 backdrop-blur-xl",
        className
      )}
    >
      <div className="min-w-0 truncate text-sm font-medium text-stone-400">
        {title ?? (
          //* phones have no sidebar to carry the logo
          <Link to="/" aria-label="Vibe Music home" className="flex items-center gap-2 md:hidden">
            <Logo className="size-8" />
            <Wordmark className="hidden min-[400px]:flex" />
          </Link>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3">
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
