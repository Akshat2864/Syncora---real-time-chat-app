import { useAuth } from "../../context/AuthContext";
import type { Message } from "../../types/chat.types";
import Avatar from "./Avatar";

interface Props {
  message: Message;
  isGroup?: boolean;
}

const MessageBubble = ({
  message,
  isGroup = false,
}: Props) => {
  const { user } = useAuth();

  const isOwnMessage = message.sender._id === user?.id;

  const time = new Date(
    message.createdAt
  ).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`flex items-end gap-2 ${
        isOwnMessage ? "justify-end" : "justify-start"
      }`}
    >
      {!isOwnMessage && (
        <Avatar
          name={message.sender.username}
          image={message.sender.avatar}
          size="sm"
        />
      )}

      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 sm:max-w-[65%] ${
          isOwnMessage
            ? "rounded-br-sm bg-teal-700 text-white"
            : "rounded-bl-sm bg-slate-800 text-slate-100"
        }`}
      >
        {isGroup && !isOwnMessage && (
          <p className="mb-1 text-xs font-semibold text-teal-400">
            {message.sender.username}
          </p>
        )}

        {message.image && (
          <img
            src={message.image}
            alt="Shared attachment"
            className="mb-2 max-h-72 rounded-lg object-contain"
          />
        )}

        {message.text && (
          <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed">
            {message.text}
          </p>
        )}

        <p
          className={`mt-1 text-right text-[10px] ${
            isOwnMessage
              ? "text-teal-200"
              : "text-slate-400"
          }`}
        >
          {time}
        </p>
      </div>
    </div>
  );
};

export default MessageBubble;