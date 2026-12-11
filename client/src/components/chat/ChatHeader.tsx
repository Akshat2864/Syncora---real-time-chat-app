import { ArrowLeft } from "lucide-react";
import { useChat } from "../../context/ChatContext";
import { useAuth } from "../../context/AuthContext";
import Avatar from "./Avatar";

const ChatHeader = () => {
  const { activeConversation, closeConversation } = useChat();
  const { user } = useAuth();

  if (!activeConversation) return null;

  const otherUser = activeConversation.members.find(
    (member) => member._id !== user?.id
  );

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
        isOnline={!activeConversation.isGroup && otherUser?.isOnline}
      />

      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold text-white">
          {name}
        </h2>

        <p className="text-xs text-slate-400">
          {activeConversation.isGroup
            ? `${activeConversation.members.length} members`
            : otherUser?.isOnline
              ? "Online"
              : "Offline"}
        </p>
      </div>

    </header>
  );
};

export default ChatHeader;