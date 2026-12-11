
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
}

const ChatContext = createContext<ChatContextType | undefined>(
  undefined
);

export const ChatProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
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
        setMessages(data.messages);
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
    if (!activeConversation || !text.trim() || messagesLoading) return;

    const conversationId = activeConversation._id;

    try {
      setError("");

      const message = await sendMessage(
        conversationId,
        text.trim()
      );

      if (activeIdRef.current === conversationId) {
        setMessages((prev) => [...prev, message]);
      }

      setConversations((prev) => {
        const conversation = prev.find(
          (item) => item._id === conversationId
        );

        if (!conversation) return prev;

        const updatedConversation = {
          ...conversation,
          lastMessage: {
            ...message,
            sender: message.sender._id,
          },
          updatedAt: message.createdAt,
        };

        return [
          updatedConversation,
          ...prev.filter(
            (item) => item._id !== conversationId
          ),
        ];
      });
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
        closeConversation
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
