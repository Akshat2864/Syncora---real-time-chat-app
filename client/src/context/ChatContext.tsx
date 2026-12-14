
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";

import type {
  Conversation,
  Message,
} from "../types/chat.types";

import {
  getConversations,
  createConversation,
  getMessages,
  sendMessage,
} from "../services/chat.service";
import { useSocket } from "./SocketContext";

import { useAuth } from "./AuthContext";
import type { MessagesReadEvent } from "../types/chat.types";
import { markMessagesAsRead } from "../services/chat.service";

interface ChatContextType {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  messages: Message[];
  loading: boolean;
  messagesLoading: boolean;
  error: string;
  fetchConversations: () => Promise<void>;
  startConversation: (receiverId: string) => Promise<void>;
  selectConversation: (conversation: Conversation) => Promise<void>;
  sendChatMessage: (text: string) => Promise<void>;
  closeConversation: () => void;
  typingUsers: Record<string, string[]>;
}

const ChatContext = createContext<ChatContextType | undefined>(
  undefined
);

const mergeMessages = (
  existing: Message[],
  incoming: Message[]
): Message[] => {
  const messageMap = new Map<string, Message>();

  existing.forEach((message) => {
    messageMap.set(message._id, message);
  });

  incoming.forEach((message) => {
    messageMap.set(message._id, message);
  });

  return Array.from(messageMap.values()).sort((a, b) => {
    return (
      new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime() ||
      a._id.localeCompare(b._id)
    );
  });
};

const updateConversationList = (
  conversations: Conversation[],
  message: Message
): Conversation[] => {
  const conversation = conversations.find(
    (item) => item._id === message.conversation
  );

  if (!conversation) return conversations;

  const previous = conversation.lastMessage;

  if (
    previous &&
    (
      previous.createdAt > message.createdAt ||
      (
        previous.createdAt === message.createdAt &&
        previous._id > message._id
      )
    )
  ) {
    return conversations;
  }

  const updatedConversation: Conversation = {
    ...conversation,
    lastMessage: {
      ...message,
      sender: message.sender._id,
    },
    updatedAt: message.createdAt,
  };

  return [
    updatedConversation,
    ...conversations.filter(
      (item) => item._id !== message.conversation
    ),
  ];
};

export const ChatProvider = ({
  children,
}: {
  children: ReactNode;
}) => {

  const [isPageVisible, setIsPageVisible] = useState(
  document.visibilityState === "visible"
);

  const { user } = useAuth();

const readingMessagesRef = useRef<Set<string>>(
  new Set()
);

  const [typingUsers, setTypingUsers] = useState<
  Record<string, string[]>
>({});

const typingTimersRef = useRef<
  Map<string, ReturnType<typeof setTimeout>>
>(new Map());
  const {socket, isConnected}= useSocket();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] =
    useState<Conversation | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [error, setError] = useState("");

  const activeIdRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);

  

  // FETCH ALL CONVERSATIONS
  const fetchConversations = async () => {
    try {
      setError("");

      const data = await getConversations();

      setConversations(data);
    } catch (error) {
      console.error(error);
      setError("Failed to load conversations");
    } finally {
      setLoading(false);
    }
  };

  // SELECT CONVERSATION
  const selectConversation = async (
    conversation: Conversation
  ) => {
    const requestId = ++requestIdRef.current;

    activeIdRef.current = conversation._id;

    setActiveConversation(conversation);
    setMessages([]);
    setMessagesLoading(true);
    setError("");

    try {
      const data = await getMessages(conversation._id);

      if (requestId === requestIdRef.current) {
        setMessages((prev) =>
  mergeMessages(prev, data.messages)
);
      }
    } catch (error) {
      if (requestId === requestIdRef.current) {
        console.error(error);
        setError("Failed to load messages");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setMessagesLoading(false);
      }
    }
  };

  // START NEW CONVERSATION
  const startConversation = async (receiverId: string) => {
    try {
      setError("");

      const conversation = await createConversation(receiverId);

      setConversations((prev) => [
        conversation,
        ...prev.filter(
          (item) => item._id !== conversation._id
        ),
      ]);

      await selectConversation(conversation);
    } catch (error) {
      console.error(error);
      setError("Failed to start conversation");
      throw error;
    }
  };

  // SEND MESSAGE
 const sendChatMessage = async (text: string) => {
  if (
    !activeConversation ||
    !text.trim() ||
    messagesLoading
  ) {
    return;
  }

  const conversationId = activeConversation._id;

  try {
    setError("");

    const message = await sendMessage(
      conversationId,
      text.trim()
    );

    if (activeIdRef.current === conversationId) {
      setMessages((prev) =>
        mergeMessages(prev, [message])
      );
    }

    setConversations((prev) =>
      updateConversationList(prev, message)
    );
  } catch (error) {
    console.error(error);
    setError("Failed to send message");
    throw error;
  }
};

  const closeConversation = () => {
  requestIdRef.current++;
  activeIdRef.current = null;

  setActiveConversation(null);
  setMessages([]);
  setMessagesLoading(false);
  setError("");
};

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
  const handleNewMessage = (message: Message) => {
    // Update the currently opened chat
    if (activeIdRef.current === message.conversation) {
      setMessages((prev) =>
        mergeMessages(prev, [message])
      );
    }

    // Update existing conversation previews
    setConversations((prev) =>
      updateConversationList(prev, message)
    );

    // Fetch conversations to discover newly created chats
    void fetchConversations();
  };

  socket.on("newMessage", handleNewMessage);

  return () => {
    socket.off("newMessage", handleNewMessage);
  };
}, [socket]);

useEffect(() => {
  if (!isConnected) return;

  const synchronize = async () => {
    await fetchConversations();

    const conversationId = activeIdRef.current;
    const requestId = requestIdRef.current;

    if (!conversationId) return;

    try {
      const data = await getMessages(conversationId);

      if (
        activeIdRef.current === conversationId &&
        requestIdRef.current === requestId
      ) {
        setMessages((prev) =>
          mergeMessages(prev, data.messages)
        );
      }
    } catch (error) {
      console.error("Message synchronization failed:", error);
    }
  };

  void synchronize();
}, [isConnected]);


useEffect(() => {
  interface TypingEvent {
    conversationId: string;
    userId: string;
  }

  const removeTypingUser = ({
    conversationId,
    userId,
  }: TypingEvent) => {
    const key = `${conversationId}:${userId}`;

    const timer = typingTimersRef.current.get(key);

    if (timer) clearTimeout(timer);

    typingTimersRef.current.delete(key);

    setTypingUsers((prev) => {
      const updated = { ...prev };

      const users = (prev[conversationId] || []).filter(
        (id) => id !== userId
      );

      if (users.length === 0) {
        delete updated[conversationId];
      } else {
        updated[conversationId] = users;
      }

      return updated;
    });
  };

  const handleTyping = (data: TypingEvent) => {
    const { conversationId, userId } = data;

    setTypingUsers((prev) => ({
      ...prev,
      [conversationId]: [
        ...new Set([
          ...(prev[conversationId] || []),
          userId,
        ]),
      ],
    }));

    const key = `${conversationId}:${userId}`;

    const existingTimer =
      typingTimersRef.current.get(key);

    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    // Fallback if stopTyping is never received
    const timer = setTimeout(() => {
      removeTypingUser(data);
    }, 4000);

    typingTimersRef.current.set(key, timer);
  };

  const clearTyping = () => {
    typingTimersRef.current.forEach((timer) => {
      clearTimeout(timer);
    });

    typingTimersRef.current.clear();
    setTypingUsers({});
  };

  socket.on("userTyping", handleTyping);
  socket.on("userStopTyping", removeTypingUser);
  socket.on("disconnect", clearTyping);

  return () => {
    socket.off("userTyping", handleTyping);
    socket.off("userStopTyping", removeTypingUser);
    socket.off("disconnect", clearTyping);

    typingTimersRef.current.forEach((timer) => {
      clearTimeout(timer);
    });

    typingTimersRef.current.clear();
  };
}, [socket]);


useEffect(() => {
  const handleMessagesRead = (
    data: MessagesReadEvent
  ) => {
    const {
      conversationId,
      userId,
      messageIds,
    } = data;

    const readIds = new Set(messageIds);

    if (activeIdRef.current === conversationId) {
      setMessages((prev) =>
        prev.map((message) => {
          if (!readIds.has(message._id)) {
            return message;
          }

          return {
            ...message,
            readBy: [
              ...new Set([
                ...message.readBy,
                userId,
              ]),
            ],
          };
        })
      );
    }

    setConversations((prev) =>
      prev.map((conversation) => {
        if (
          conversation._id !== conversationId ||
          !conversation.lastMessage ||
          !readIds.has(conversation.lastMessage._id)
        ) {
          return conversation;
        }

        return {
          ...conversation,
          lastMessage: {
            ...conversation.lastMessage,
            readBy: [
              ...new Set([
                ...conversation.lastMessage.readBy,
                userId,
              ]),
            ],
          },
        };
      })
    );

    if (userId === user?.id) {
      void fetchConversations();
    }
  };

  socket.on("messagesRead", handleMessagesRead);

  return () => {
    socket.off("messagesRead", handleMessagesRead);
  };
}, [socket, user?.id]);

useEffect(() => {
  const handleVisibility = () => {
    setIsPageVisible(
      document.visibilityState === "visible"
    );
  };

  document.addEventListener(
    "visibilitychange",
    handleVisibility
  );

  return () => {
    document.removeEventListener(
      "visibilitychange",
      handleVisibility
    );
  };
}, []);


useEffect(() => {
  if (
    !user?.id ||
    !activeConversation ||
    messagesLoading ||
    !isPageVisible ||
    !isConnected
  ) {
    return;
  }

  const userId = user.id;
  const conversationId = activeConversation._id;

  const unreadMessageIds = messages
    .filter(
      (message) =>
        message.sender._id !== userId &&
        !message.readBy.includes(userId) &&
        !readingMessagesRef.current.has(message._id)
    )
    .map((message) => message._id);

  if (unreadMessageIds.length === 0) return;

  unreadMessageIds.forEach((id) => {
    readingMessagesRef.current.add(id);
  });

  const markAsRead = async () => {
    try {
      // Backend accepts a maximum of 100 IDs
      for (
        let i = 0;
        i < unreadMessageIds.length;
        i += 100
      ) {
        const batch = unreadMessageIds.slice(
          i,
          i + 100
        );

        await markMessagesAsRead(
          conversationId,
          batch
        );

        const readIds = new Set(batch);

        if (
          activeIdRef.current === conversationId
        ) {
          setMessages((prev) =>
            prev.map((message) =>
              readIds.has(message._id)
                ? {
                    ...message,
                    readBy: [
                      ...new Set([
                        ...message.readBy,
                        userId,
                      ]),
                    ],
                  }
                : message
            )
          );
        }
      }

      await fetchConversations();
    } catch (error) {
      console.error(
        "Failed to mark messages as read:",
        error
      );
    } finally {
      unreadMessageIds.forEach((id) => {
        readingMessagesRef.current.delete(id);
      });
    }
  };

  void markAsRead();
}, [
  messages,
  activeConversation?._id,
  user?.id,
  messagesLoading,
  isPageVisible,
  isConnected,
]);


  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        messages,
        loading,
        messagesLoading,
        error,
        fetchConversations,
        startConversation,
        selectConversation,
        sendChatMessage,
        closeConversation,
        typingUsers,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);

  if (!context) {
    throw new Error(
      "useChat must be used inside ChatProvider"
    );
  }

  return context;
};
