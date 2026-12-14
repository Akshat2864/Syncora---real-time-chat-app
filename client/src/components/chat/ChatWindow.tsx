import { useEffect, useRef } from "react";
import { Loader2, MessageCircle } from "lucide-react";

import { useChat } from "../../context/ChatContext";

import ChatHeader from "./ChatHeader";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import EmptyChat from "./EmptyChat";
import TypingIndicator from "./TypingIndicator";

const ChatWindow = () => {
  const { activeConversation, messages, messagesLoading, error, typingUsers } = useChat();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isTyping = activeConversation
  ? (typingUsers[activeConversation._id] || []).length > 0
  : false;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, messagesLoading, isTyping]);

  if (!activeConversation) {
    return <EmptyChat />;
  }

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col bg-slate-950">
      {/* CHAT HEADER */}
      <ChatHeader />

      {/* MESSAGE HISTORY */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8">
        {messagesLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 size={30} className="animate-spin text-teal-400" />
          </div>
        ) : messages.length === 0 && !isTyping ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <MessageCircle size={42} className="text-slate-700" />

            <h3 className="font-medium text-slate-300">No messages yet</h3>

            <p className="text-sm text-slate-500">
              Say hello and start the conversation!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <MessageBubble
                key={message._id}
                message={message}
                isGroup={activeConversation.isGroup}
              />
            ))}

            {isTyping && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <p className="bg-red-500/10 px-4 py-2 text-center text-xs text-red-400">
          {error}
        </p>
      )}

      {/* MESSAGE INPUT */}
      <MessageInput key={activeConversation._id} />
    </section>
  );
};

export default ChatWindow;
