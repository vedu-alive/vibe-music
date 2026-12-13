import Equalizer from "@/components/Equalizer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useChatStore } from "@/store/useChatStore";
import { User } from "@/types";

type Props = {
  selectUser: (user: User) => void;
  user: User;
};

//* activity strings look like "Playing <title> by <artist>"
const parseActivity = (activity: string | undefined) => {
  const match = activity?.match(/^Playing (.+) by (.+)$/);
  return match ? { title: match[1], artist: match[2] } : null;
};

const MapUserWithActivity = ({ selectUser, user }: Props) => {
  const isOnline = useChatStore((s) => s.onlineUsers.has(user.clerkId));
  const activity = useChatStore((s) => s.userActivities.get(user.clerkId));
  const playing = parseActivity(activity);

  return (
    <button
      type="button"
      onClick={() => selectUser(user)}
      className="group w-full rounded-xl p-3 text-left transition-colors hover:bg-white/[0.05]"
    >
      <div className="flex items-start gap-3">
        <div className="relative shrink-0">
          <Avatar className={cn("size-10 ring-2", playing ? "ring-saffron-400/60" : "ring-white/10")}>
            <AvatarImage src={user.imageUrl} alt={user.fullName} />
            <AvatarFallback className="bg-ink-700 text-sm">{user.fullName[0]}</AvatarFallback>
          </Avatar>
          <span
            className={cn(
              "absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-ink-900",
              isOnline ? "bg-emerald-400" : "bg-stone-600"
            )}
            aria-label={isOnline ? "Online" : "Offline"}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-white">{user.fullName}</span>
            {playing && <Equalizer className="h-3 shrink-0" />}
          </div>
          {playing ? (
            <div className="mt-0.5">
              <div className="truncate text-xs font-medium text-saffron-200">{playing.title}</div>
              <div className="truncate text-xs text-stone-400">{playing.artist}</div>
            </div>
          ) : (
            <div className="mt-0.5 text-xs text-stone-500">{isOnline ? "Online · Idle" : "Offline"}</div>
          )}
        </div>
      </div>
    </button>
  );
};

export default MapUserWithActivity;
