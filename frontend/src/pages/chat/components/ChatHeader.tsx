import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useCallStore } from "@/store/useCallStore";
import { useChatStore } from "@/store/useChatStore";
import { ArrowLeft, Phone, Video } from "lucide-react";

const parseActivity = (activity?: string) => activity?.match(/^Playing (.+) by (.+)$/);

const CALL_TYPES = [
  { label: "Voice call", video: false, icon: Phone },
  { label: "Video call", video: true, icon: Video },
];

const ChatHeader = () => {
  const { selectedUser, setSelectedUser, onlineUsers, userActivities } = useChatStore();
  const { startCall, status } = useCallStore();

  if (!selectedUser) return null;
  const isOnline = onlineUsers.has(selectedUser.clerkId);
  const playing = parseActivity(userActivities.get(selectedUser.clerkId));

  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-3 py-3 md:px-5">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => setSelectedUser(null)}
          aria-label="Back to friends"
          className="-mr-1 flex size-10 shrink-0 items-center justify-center rounded-full text-stone-300 active:bg-white/10 md:hidden"
        >
          <ArrowLeft className="size-5" />
        </button>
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
      <div className="flex shrink-0 items-center gap-2">
        {CALL_TYPES.map(({ label, video, icon: Icon }) => (
          <button
            key={label}
            type="button"
            onClick={() => startCall(selectedUser, video)}
            disabled={!isOnline || status !== "idle"}
            aria-label={`${label} ${selectedUser.fullName}`}
            title={isOnline ? `Start ${label.toLowerCase()}` : "User is offline"}
            className="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.05] text-sm font-medium text-white transition-all hover:border-saffron-400/40 hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-40 xl:px-4"
          >
            <Icon className="size-4" />
            <span className="hidden xl:inline">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ChatHeader;
