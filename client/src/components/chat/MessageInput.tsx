
import {
  useState,
  useRef,
  useEffect,
  type FormEvent,
} from "react";

import { Send, Loader2 } from "lucide-react";
import { useChat } from "../../context/ChatContext";
import { useSocket } from "../../context/SocketContext";

const MessageInput = () => {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const {
    activeConversation,
    sendChatMessage,
    messagesLoading,
  } = useChat();

  const { socket } = useSocket();

  const typingTimeoutRef = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const isTypingRef = useRef(false);
  const lastTypingEmitRef = useRef(0);

  const conversationId = activeConversation?._id;

  // STOP TYPING
  const stopTyping = () => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    if (isTypingRef.current && conversationId) {
      if (socket.connected) {
        socket.emit("stopTyping", conversationId);
      }

      isTypingRef.current = false;
    }

    lastTypingEmitRef.current = 0;
  };

  // HANDLE INPUT
  const handleChange = (value: string) => {
    setText(value);

    if (!value.trim()) {
      stopTyping();
      return;
    }

    if (!conversationId || !socket.connected) return;

    const now = Date.now();

    // Emit at most once every second while typing
    if (
      !isTypingRef.current ||
      now - lastTypingEmitRef.current >= 1000
    ) {
      socket.emit("typing", conversationId);

      isTypingRef.current = true;
      lastTypingEmitRef.current = now;
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 2000);
  };

  // CLEANUP WHEN SWITCHING CHATS
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (
        isTypingRef.current &&
        conversationId &&
        socket.connected
      ) {
        socket.emit("stopTyping", conversationId);
      }

      isTypingRef.current = false;
      lastTypingEmitRef.current = 0;
    };
  }, [conversationId, socket]);

  // SEND MESSAGE
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!text.trim() || sending || messagesLoading) {
      return;
    }

    stopTyping();
    setSending(true);

    try {
      await sendChatMessage(text);
      setText("");
    } catch (error) {
      console.error("Message sending failed:", error);
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-3 border-t border-slate-800 bg-slate-900 p-4"
    >
      <input
        type="text"
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={stopTyping}
        placeholder="Type a message..."
        maxLength={5000}
        disabled={sending || messagesLoading}
        className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-teal-500"
      />

      <button
        type="submit"
        aria-label="Send message"
        disabled={
          !text.trim() || sending || messagesLoading
        }
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {sending ? (
          <Loader2 size={20} className="animate-spin" />
        ) : (
          <Send size={20} />
        )}
      </button>
    </form>
  );
};

export default MessageInput;
