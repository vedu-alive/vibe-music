import Topbar from "@/components/Topbar";
import { useChatStore } from "@/store/useChatStore";
import { useUser } from "@clerk/clerk-react";
import { useEffect, useRef } from "react";
import UsersList from "./components/UsersList";
import EmptyState from "./components/EmptyState";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import MessageInput from "./components/MessageInput";
import { formatChatTime } from "@/utils";
import ChatHeader from "./components/ChatHeader";
import MessageSkeleton from "@/components/Skeletons/MessageSkeleton";
import { cn } from "@/lib/utils";

const Chat = () => {
  const { messages, selectedUser, messageLoading, fetchUsers, fetchMessages, setChatOpen, markConversationRead } =
    useChatStore();
  const { user } = useUser();
  const bottomRef = useRef<HTMLDivElement>(null);

  //* keep the newest message in view
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages, messageLoading]);

  useEffect(() => {
    if (user) fetchUsers();
  }, [user, fetchUsers]);

  useEffect(() => {
    if (selectedUser) fetchMessages(selectedUser.clerkId);
  }, [selectedUser, fetchMessages]);

  //* messages are read once the conversation is on screen in a visible tab
  useEffect(() => {
    setChatOpen(true);
    document.addEventListener("visibilitychange", markConversationRead);
    return () => {
      document.removeEventListener("visibilitychange", markConversationRead);
      setChatOpen(false);
    };
  }, [setChatOpen, markConversationRead]);

  return (
    <main className="flex h-full flex-col">
      <Topbar title="Messages" className={cn(selectedUser && "hidden md:flex")} />
      <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[76px_1fr] lg:grid-cols-[280px_1fr]">
        {/* phones show either the friends list or the conversation */}
        <UsersList className={cn(selectedUser && "hidden md:flex")} />
        <div className={cn("min-h-0 min-w-0 flex-col md:flex", selectedUser ? "flex" : "hidden")}>
          {selectedUser ? (
            <>
              <ChatHeader />
              <ScrollArea className="min-h-0 flex-1">
                <div className="space-y-3 px-3 py-4 md:px-5 md:py-6">
                  {messageLoading ? (
                    <MessageSkeleton />
                  ) : (
                    messages.map((message) => {
                      const mine = message.senderId === user?.id;
                      return (
                        <div
                          key={message._id}
                          className={cn("flex animate-fade-up items-end gap-2.5", mine && "flex-row-reverse")}
                        >
                          <Avatar className="size-7 ring-1 ring-white/10">
                            <AvatarImage src={mine ? user?.imageUrl : selectedUser.imageUrl} />
                            <AvatarFallback className="bg-ink-700 text-xs">
                              {(mine ? user?.firstName : selectedUser.fullName)?.[0] ?? "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div
                            className={cn(
                              "max-w-[80%] md:max-w-[72%] rounded-2xl px-4 py-2.5 shadow-sm",
                              mine
                                ? "rounded-br-md bg-gradient-to-br from-saffron-400 via-orange-500 to-rose-500 text-ink-950"
                                : "rounded-bl-md border border-white/[0.06] bg-white/[0.06] text-stone-100"
                            )}
                          >
                            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.content}</p>
                            <span
                              className={cn(
                                "mt-1 block text-right text-[10px] font-medium",
                                mine ? "text-ink-950/60" : "text-stone-500"
                              )}
                            >
                              {formatChatTime(message.createdAt)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                  {!messageLoading && messages.length === 0 && (
                    <div className="py-16 text-center">
                      <p className="text-3xl" aria-hidden>👋</p>
                      <p className="mt-3 text-sm text-stone-400">
                        No messages yet. Say hi to <span className="text-white">{selectedUser.fullName}</span>!
                      </p>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>
              </ScrollArea>
              <MessageInput />
            </>
          ) : (
            <EmptyState />
          )}
        </div>
      </div>
    </main>
  );
};

export default Chat;
