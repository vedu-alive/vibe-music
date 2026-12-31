import { useChatStore } from "@/store/useChatStore";
import { useUser } from "@clerk/clerk-react";
import { SendHorizontal } from "lucide-react";
import { useState } from "react";

const MessageInput = () => {
  const [newMessage, setNewMessage] = useState("");
  const { user } = useUser();
  const { selectedUser, sendMessage } = useChatStore();

  const handleSend = () => {
    if (selectedUser && newMessage.trim() && user) {
      sendMessage(selectedUser.clerkId, newMessage);
      setNewMessage("");
    }
  };

  return (
    <div className="border-t border-white/[0.06] p-2 md:p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] p-1.5 pl-5 transition-colors focus-within:border-saffron-400/40"
      >
        <input
          placeholder={selectedUser ? `Message ${selectedUser.fullName}…` : "Type a message"}
          aria-label="Message"
          value={newMessage}
          maxLength={2000}
          onChange={(e) => setNewMessage(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-base md:text-sm text-white placeholder:text-stone-500 focus:outline-none focus-visible:ring-0"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!newMessage.trim()}
          className="btn-brand flex size-10 shrink-0 md:size-9 items-center justify-center rounded-full disabled:opacity-40 disabled:shadow-none"
        >
          <SendHorizontal className="size-4" />
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
