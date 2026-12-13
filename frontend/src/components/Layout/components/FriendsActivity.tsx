import UsersListSkeleton from "@/components/Skeletons/UserListSkeleton";
import SignInOAuthButton from "@/components/SignInOAuthButton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChatStore } from "@/store/useChatStore";
import { User } from "@/types";
import { useUser } from "@clerk/clerk-react";
import { Headphones, Users } from "lucide-react";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import MapUserWithActivity from "./MapUserWithActivity";

const LoginPrompt = () => (
  <div className="flex h-full flex-col items-center justify-center space-y-5 p-6 text-center">
    <div className="relative">
      <div className="absolute -inset-2 animate-pulse rounded-full bg-brand opacity-50 blur-xl" aria-hidden />
      <div className="relative rounded-full border border-white/10 bg-ink-900 p-4">
        <Headphones className="size-7 text-saffron-300" />
      </div>
    </div>
    <div className="max-w-[230px] space-y-2">
      <h3 className="heading-display text-lg font-semibold text-white">See what friends are playing</h3>
      <p className="text-sm text-stone-400">Sign in to discover what your friends are enjoying right now.</p>
    </div>
    <SignInOAuthButton />
  </div>
);

const FriendsActivity = () => {
  const { fetchUsers, isLoading, users, setSelectedUser, onlineUsers } = useChatStore();
  const { user } = useUser();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const selectUser = (u: User) => {
    setSelectedUser(u);
    if (pathname !== "/chat") navigate("/chat");
  };

  useEffect(() => {
    if (user) fetchUsers();
  }, [fetchUsers, user]);

  //* online friends first
  const sorted = [...users].sort(
    (a, b) => Number(onlineUsers.has(b.clerkId)) - Number(onlineUsers.has(a.clerkId))
  );
  const onlineCount = users.filter((u) => onlineUsers.has(u.clerkId)).length;

  return (
    <aside className="glass flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-4">
        <div className="flex items-center gap-2.5">
          <Users className="size-[1.15rem] shrink-0 text-stone-300" />
          <h2 className="text-sm font-semibold text-white">Friend activity</h2>
        </div>
        {user && users.length > 0 && (
          <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
            {onlineCount} online
          </span>
        )}
      </div>
      {!user ? (
        <LoginPrompt />
      ) : isLoading ? (
        <div className="p-2">
          <UsersListSkeleton />
        </div>
      ) : users.length === 0 ? (
        <p className="p-6 text-center text-sm text-stone-400">
          No one else is here yet. Invite a friend to listen together!
        </p>
      ) : (
        <ScrollArea className="flex-1">
          <div className="space-y-1 p-2">
            {sorted.map((u) => (
              <MapUserWithActivity key={u._id} selectUser={selectUser} user={u} />
            ))}
          </div>
        </ScrollArea>
      )}
    </aside>
  );
};

export default FriendsActivity;
