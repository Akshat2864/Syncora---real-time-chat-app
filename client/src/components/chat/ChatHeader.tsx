import { ArrowLeft } from "lucide-react";
import { useChat } from "../../context/ChatContext";
import { useAuth } from "../../context/AuthContext";
import Avatar from "./Avatar";
import { useSocket } from "../../context/SocketContext";

const ChatHeader = () => {
  const { onlineUsers, isConnected } = useSocket();
  const { activeConversation, closeConversation, typingUsers } = useChat();
  const { user } = useAuth();

  if (!activeConversation) return null;
  const currentTypingUsers =
  typingUsers[activeConversation._id] || [];

const isTyping = currentTypingUsers.length > 0;

const typingNames = activeConversation.members
  .filter((member) =>
    currentTypingUsers.includes(member._id)
  )
  .map((member) => member.username);

  const otherUser = activeConversation.members.find(
    (member) => member._id !== user?.id
  );

  const isOnline = otherUser
  ? onlineUsers.includes(otherUser._id)
  : false;

  const name = activeConversation.isGroup
    ? activeConversation.groupName
    : otherUser?.username || "Unknown user";

  const image = activeConversation.isGroup
    ? activeConversation.groupAvatar
    : otherUser?.avatar;

  return (
    <header className="flex items-center gap-3 border-b border-slate-800 bg-slate-900 px-5 py-3">

      <button
        onClick={closeConversation}
        aria-label="Back to conversations"
        className="text-slate-400 hover:text-white md:hidden"
      >
        <ArrowLeft size={22} />
      </button>

     <Avatar
  name={name}
  image={image}
  isOnline={!activeConversation.isGroup && isOnline}
/>

      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold text-white">
          {name}
        </h2>

        <p
  className={`text-xs ${
    isTyping ||
    (isOnline && isConnected && !activeConversation.isGroup)
      ? "text-teal-400"
      : "text-slate-400"
  }`}
>
  {!isConnected
    ? "Connecting..."
    : isTyping
      ? activeConversation.isGroup
        ? `${typingNames.join(", ") || "Someone"} typing...`
        : "typing..."
      : activeConversation.isGroup
        ? `${activeConversation.members.length} members`
        : isOnline
          ? "Online"
          : "Offline"}
</p>
      </div>

    </header>
  );
};

export default ChatHeader;