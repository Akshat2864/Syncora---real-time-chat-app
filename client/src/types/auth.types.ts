
export interface User {
  id: string;
  username: string;
  email: string;
  avatar: string;
  bio: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}
