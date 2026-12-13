import { Logo } from "@/assets/Logo";
import { UserButton } from "@clerk/clerk-react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const AdminHeader = () => {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <Link to="/" aria-label="Home">
          <Logo className="size-12" />
        </Link>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-saffron-300/90">Dashboard</p>
          <h1 className="heading-display text-3xl font-semibold text-white">Music Manager</h1>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-stone-200 transition-colors hover:bg-white/[0.08] hover:text-white"
        >
          <ArrowLeft className="size-4" /> Back to app
        </Link>
        <UserButton appearance={{ elements: { avatarBox: "size-9 ring-2 ring-white/10" } }} />
      </div>
    </div>
  );
};

export default AdminHeader;
