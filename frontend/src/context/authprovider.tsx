import { useState } from "react";
import { api } from "../services/api";
import { AuthContext, type LoginData, type User } from "./authcontext";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  async function login(data: LoginData) {
    await api.post("/auth/login", data);
  }

  async function logout() {
    await api.get("/auth/logout");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
