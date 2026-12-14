import api from "./api";

import type {
  ChatUser,
  Conversation,
  Message,
  Pagination,
} from "../types/chat.types";

export const searchUsers = async (
  search: string
): Promise<ChatUser[]> => {
  const response = await api.get("/users/search", {
    params: { search },
  });

  return response.data.users;
};

export const createConversation = async (
  receiverId: string
): Promise<Conversation> => {
  const response = await api.post("/conversations", {
    receiverId,
  });

  return response.data.conversation;
};

export const getConversations = async (): Promise<
  Conversation[]
> => {
  const response = await api.get("/conversations");

  return response.data.conversations;
};

export const getMessages = async (
  conversationId: string,
  page = 1,
  limit = 30
): Promise<{
  messages: Message[];
  pagination: Pagination;
}> => {
  const response = await api.get(
    `/messages/${conversationId}`,
    {
      params: { page, limit },
    }
  );

  return {
    messages: response.data.messages,
    pagination: response.data.pagination,
  };
};

export const sendMessage = async (
  conversationId: string,
  text: string
): Promise<Message> => {
  const response = await api.post(
    `/messages/${conversationId}`,
    { text }
  );

  return response.data.message;
};

export const markMessagesAsRead = async (
  conversationId: string,
  messageIds: string[]
): Promise<void> => {
  await api.patch(
    `/messages/${conversationId}/read`,
    { messageIds }
  );
};