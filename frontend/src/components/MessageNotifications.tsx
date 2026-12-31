import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { playMessageChime } from "@/lib/callAudio";
import { useCallStore } from "@/store/useCallStore";
import { useChatStore } from "@/store/useChatStore";
import { User } from "@/types";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

//* returns false when the browser cannot show it (no permission, or Android
//* Chrome, where the constructor throws)
const showBrowserNotification = (title: string, body: string, icon: string | undefined, tag: string, onClick: () => void) => {
  if (!("Notification" in window) || Notification.permission !== "granted") return false;
  try {
    //* the tag stops several open tabs from each showing the same message
    const notification = new Notification(title, { body, icon, tag });
    notification.onclick = () => {
      window.focus();
      onClick();
      notification.close();
    };
    return true;
  } catch {
    return false;
  }
};

//* announces messages that arrive while their conversation is not on screen
const MessageNotifications = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const openChat = (sender: User | null) => {
      if (sender) useChatStore.getState().setSelectedUser(sender);
      navigate("/chat");
    };

    return useChatStore.subscribe(({ lastUnread }, prev) => {
      if (!lastUnread || lastUnread === prev.lastUnread) return;
      const { message, sender } = lastUnread;
      const name = sender?.fullName ?? "New message";
      const open = () => openChat(sender);

      if (document.hidden && showBrowserNotification(name, message.content, sender?.imageUrl, message._id, open)) return;

      if (useCallStore.getState().status === "idle") playMessageChime();
      toast.custom(
        (t) => (
          <button
            type="button"
            onClick={() => {
              toast.dismiss(t.id);
              open();
            }}
            className={`flex w-80 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border border-white/10 bg-ink-900 p-3 text-left text-white shadow-xl shadow-black/40 transition-opacity ${
              t.visible ? "opacity-100" : "opacity-0"
            }`}
          >
            <Avatar className="size-10 ring-2 ring-white/10">
              <AvatarImage src={sender?.imageUrl} />
              <AvatarFallback className="bg-ink-700">{name[0]}</AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{name}</span>
              <span className="block truncate text-xs text-stone-400">{message.content}</span>
            </span>
          </button>
        ),
        //* one toast per sender, replaced by their newest message
        { id: `message-${message.senderId}`, duration: 5000 }
      );
    });
  }, [navigate]);

  return null;
};

export default MessageNotifications;
