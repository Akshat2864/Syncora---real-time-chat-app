export interface ChatUser {
  _id: string;
  username: string;
  avatar: string;
  bio?: string;
  isOnline?: boolean;
  lastSeen?: string | null;
}

export interface Message {
  _id: string;
  conversation: string;
  sender: ChatUser;
  text: string;
  image: string;
  readBy: string[];
  createdAt: string;
  updatedAt: string;
}

export interface LastMessage {
  _id: string;
  conversation: string;
  sender: string;
  text: string;
  image: string;
  readBy: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  _id: string;
  members: ChatUser[];
  isGroup: boolean;
  groupName: string;
  groupAvatar: string;
  groupAdmin: string | null;
  lastMessage: LastMessage | null;
  createdAt: string;
  updatedAt: string;
  unreadCount?:number;
}

export interface Pagination {
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface MessagesReadEvent {
  conversationId: string;
  userId: string;
  messageIds: string[];
}