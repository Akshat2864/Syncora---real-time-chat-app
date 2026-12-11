import { Loader2, MessageCircle } from "lucide-react";
import { useChat } from "../../context/ChatContext";
import ConversationItem from "./ConversationItem";

const ConversationList = () => {
  const { conversations, loading } = useChat();

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2
          className="animate-spin text-teal-400"
          size={24}
        />
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 p-8 text-center">
        <MessageCircle
          size={36}
          className="text-slate-600"
        />

        <p className="text-sm text-slate-400">
          No conversations yet
        </p>

        <p className="text-xs text-slate-500">
          Search for someone to start chatting.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2">
      {conversations.map((conversation) => (
        <ConversationItem
          key={conversation._id}
          conversation={conversation}
        />
      ))}
    </div>
  );
};

export default ConversationList;