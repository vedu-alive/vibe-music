import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useCallStore } from "@/store/useCallStore";
import { useChatStore } from "@/store/useChatStore";
import { Video } from "lucide-react";

const parseActivity = (activity?: string) => activity?.match(/^Playing (.+) by (.+)$/);

const ChatHeader = () => {
  const { selectedUser, onlineUsers, userActivities } = useChatStore();
  const { startCall, status } = useCallStore();

  if (!selectedUser) return null;
  const isOnline = onlineUsers.has(selectedUser.clerkId);
  const playing = parseActivity(userActivities.get(selectedUser.clerkId));

  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] px-5 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative shrink-0">
          <Avatar className="size-10 ring-2 ring-white/10">
            <AvatarImage src={selectedUser.imageUrl} />
            <AvatarFallback className="bg-ink-700">{selectedUser.fullName[0]}</AvatarFallback>
          </Avatar>
          <span
            className={cn(
              "absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-ink-900",
              isOnline ? "bg-emerald-400" : "bg-stone-600"
            )}
          />
        </div>
        <div className="min-w-0">
          <h2 className="truncate font-semibold text-white">{selectedUser.fullName}</h2>
          <p className="truncate text-xs text-stone-400">
            {playing ? (
              <span className="text-saffron-200">♫ {playing[1]}</span>
            ) : isOnline ? (
              "Online"
            ) : (
              "Offline"
            )}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => startCall(selectedUser)}
        disabled={!isOnline || status !== "idle"}
        aria-label={`Video call ${selectedUser.fullName}`}
        title={isOnline ? "Start video call" : "User is offline"}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 text-sm font-medium text-white transition-all hover:border-saffron-400/40 hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Video className="size-4" />
        <span className="hidden sm:inline">Video call</span>
      </button>
    </div>
  );
};

export default ChatHeader;
