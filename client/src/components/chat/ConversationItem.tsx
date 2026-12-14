import type { Conversation } from "../../types/chat.types";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import Avatar from "./Avatar";
import { useSocket } from "../../context/SocketContext";

interface Props {
  conversation: Conversation;
}

const ConversationItem = ({ conversation }: Props) => {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();

  const unreadCount = conversation.unreadCount ?? 0;

  const {
    activeConversation,
    selectConversation,
  } = useChat();

  const otherUser = conversation.members.find(
    (member) => member._id !== user?.id
  );

  const isOnline = otherUser
  ? onlineUsers.includes(otherUser._id)
  : false;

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
      isOnline={!conversation.isGroup && isOnline}
    />

    <div className="min-w-0 flex-1">
      <div className="flex items-center justify-between gap-2">
        <h3 className="truncate text-sm font-semibold text-white">
          {name}
        </h3>

        <span
          className={`shrink-0 text-[11px] ${
            unreadCount > 0
              ? "text-teal-400"
              : "text-slate-500"
          }`}
        >
          {time}
        </span>
      </div>

      {/* Last message and unread badge */}
      <div className="mt-1 flex items-center justify-between gap-2">
        <p
          className={`min-w-0 flex-1 truncate text-xs ${
            unreadCount > 0
              ? "font-medium text-slate-200"
              : "text-slate-400"
          }`}
        >
          {lastMessage?.sender === user?.id && "You: "}

          {lastMessage
            ? lastMessage.text || "📷 Image"
            : "Start a conversation"}
        </p>

        {/* Unread message count */}
        {unreadCount > 0 && (
          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-teal-500 px-1.5 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </div>
    </div>
  </button>
);
};

export default ConversationItem;