import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import UnreadBadge from "@/components/UnreadBadge";
import UsersListSkeleton from "@/components/Skeletons/UserListSkeleton";
import { cn } from "@/lib/utils";
import { useChatStore } from "@/store/useChatStore";
import EnableNotifications from "./EnableNotifications";

const UsersList = ({ className }: { className?: string }) => {
  const { users, selectedUser, setSelectedUser, onlineUsers, unreadCounts, isLoading } = useChatStore();

  return (
    <div className={cn("flex min-h-0 flex-col border-white/[0.06] md:border-r", className)}>
      <p className="px-5 pb-2 pt-5 text-xs font-semibold uppercase tracking-[0.18em] text-stone-500 md:hidden lg:block">
        Friends
      </p>
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-1 p-2 lg:p-3">
          {isLoading ? (
            <UsersListSkeleton />
          ) : users.length === 0 ? (
            <p className="p-4 text-center text-sm text-stone-400 md:hidden lg:block">No one else is here yet.</p>
          ) : (
            users.map((user) => {
              const active = selectedUser?.clerkId === user.clerkId;
              const online = onlineUsers.has(user.clerkId);
              return (
                <button
                  type="button"
                  key={user._id}
                  onClick={() => setSelectedUser(user)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors md:justify-center lg:justify-start",
                    active
                      ? "bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]"
                      : "hover:bg-white/[0.04]"
                  )}
                >
                  <div className="relative shrink-0">
                    <Avatar className={cn("size-10 ring-2", active ? "ring-saffron-400/60" : "ring-white/10")}>
                      <AvatarImage src={user.imageUrl} />
                      <AvatarFallback className="bg-ink-700">{user.fullName[0]}</AvatarFallback>
                    </Avatar>
                    <span
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-ink-900",
                        online ? "bg-emerald-400" : "bg-stone-600"
                      )}
                      aria-label={online ? "Online" : "Offline"}
                    />
                    <UnreadBadge
                      count={unreadCounts.get(user.clerkId) ?? 0}
                      className="absolute -right-1.5 -top-1.5"
                    />
                  </div>
                  <div className="min-w-0 flex-1 md:hidden lg:block">
                    <p className="truncate text-sm font-semibold text-white">{user.fullName}</p>
                    <p className={cn("text-xs", online ? "text-emerald-300/80" : "text-stone-500")}>
                      {online ? "Online" : "Offline"}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </ScrollArea>
      <EnableNotifications />
    </div>
  );
};

export default UsersList;
