import { cn } from "@/lib/utils";
import { SignedIn } from "@clerk/clerk-react";
import { Compass, Home, MessageCircle } from "lucide-react";
import { NavLink } from "react-router-dom";

const itemClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
    isActive ? "text-saffron-300" : "text-stone-400"
  );

//* bottom tab bar that replaces the sidebar on phones
const MobileNav = () => (
  <nav aria-label="Main" className="flex border-t border-white/[0.06]">
    <NavLink to="/" end className={itemClass}>
      <Home className="size-5" /> Home
    </NavLink>
    <NavLink to="/browse" className={itemClass}>
      <Compass className="size-5" /> Browse
    </NavLink>
    <SignedIn>
      <NavLink to="/chat" className={itemClass}>
        <MessageCircle className="size-5" /> Messages
      </NavLink>
    </SignedIn>
  </nav>
);

export default MobileNav;
