import { createContext } from "react";

export type User = {
  id: string;
  name: string;
  email: string;
  globalRole: "GLOBAL_ADMIN" | "GLOBAL_USER"
};

export type LoginData = {
  email: string;
  password: string;
};

export type AuthContextType = {
  user: User | null;
  setUser: (user: User | null) => void;
  login: (data: LoginData) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | null>(null);
