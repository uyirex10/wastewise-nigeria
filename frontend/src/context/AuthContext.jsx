import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login: async (payload) => {
      const { data } = await api.post("/auth/login", payload);
      setUser(data.user);
      return data.user;
    },
    register: async (payload) => {
      const { data } = await api.post("/auth/register", payload);
      return data;
    },
    verifyEmail: async (token) => {
      const { data } = await api.get(`/auth/verify-email/${token}`);
      setUser(data.user);
      return data.user;
    },
    logout: async () => {
      await api.post("/auth/logout");
      setUser(null);
    },
    updateProfile: async (payload) => {
      const { data } = await api.put("/auth/profile", payload);
      setUser(data.user);
      return data.user;
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
