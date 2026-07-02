import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import type { User } from "../../lib/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; currency: string }) => Promise<void>;
  demoLogin: () => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("finpilot_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api<{ user: User }>("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem("finpilot_token"))
      .finally(() => setLoading(false));
  }, []);

  async function persistAuth(request: Promise<{ user: User; token: string }>) {
    const data = await request;
    localStorage.setItem("finpilot_token", data.token);
    setUser(data.user);
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      setUser,
      login: (email, password) => persistAuth(api("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) })),
      register: (payload) => persistAuth(api("/auth/register", { method: "POST", body: JSON.stringify(payload) })),
      demoLogin: () => persistAuth(api("/auth/demo", { method: "POST" })),
      logout: () => {
        localStorage.removeItem("finpilot_token");
        setUser(null);
      }
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
