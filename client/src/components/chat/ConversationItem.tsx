import type { Conversation } from "../../types/chat.types";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import Avatar from "./Avatar";

interface Props {
  conversation: Conversation;
}

const ConversationItem = ({ conversation }: Props) => {
  const { user } = useAuth();

  const {
    activeConversation,
    selectConversation,
  } = useChat();

  const otherUser = conversation.members.find(
    (member) => member._id !== user?.id
  );

  const name = conversation.isGroup
    ? conversation.groupName
    : otherUser?.username || "Unknown user";

  const image = conversation.isGroup
    ? conversation.groupAvatar
    : otherUser?.avatar;

  const isActive =
    activeConversation?._id === conversation._id;

  const lastMessage = conversation.lastMessage;

  const time = lastMessage
    ? new Date(lastMessage.createdAt).toLocaleTimeString(
        [],
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      )
    : "";

  return (
    <button
      onClick={() => selectConversation(conversation)}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
        isActive
          ? "bg-teal-500/10"
          : "hover:bg-slate-800"
      }`}
    >
      <Avatar
        name={name}
        image={image}
        isOnline={!conversation.isGroup && otherUser?.isOnline}
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-semibold text-white">
            {name}
          </h3>

          <span className="shrink-0 text-[11px] text-slate-500">
            {time}
          </span>
        </div>

        <p className="mt-1 truncate text-xs text-slate-400">
          {lastMessage?.sender === user?.id && "You: "}

          {lastMessage
            ? lastMessage.text || "📷 Image"
            : "Start a conversation"}
        </p>
      </div>
    </button>
  );
};

export default ConversationItem;