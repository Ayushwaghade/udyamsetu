import React, { createContext, useContext, useState } from "react";
import {
  useGetCurrentUser,
  useGetCart,
  getGetCurrentUserQueryKey,
  getGetCartQueryKey,
} from "@workspace/api-client-react";
import type { User, CartItem } from "@workspace/api-client-react";

interface AuthContextType {
  token: string | null;
  user: User | null;
  setToken: (token: string | null) => void;
  logout: () => void;
  cartCount: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(
    localStorage.getItem("udyamsetu_token")
  );

  const setToken = (newToken: string | null) => {
    if (newToken) {
      localStorage.setItem("udyamsetu_token", newToken);
    } else {
      localStorage.removeItem("udyamsetu_token");
    }
    setTokenState(newToken);
  };

  const logout = () => {
    setToken(null);
  };

  const { data: user } = useGetCurrentUser({
    query: {
      enabled: !!token,
      retry: false,
      queryKey: getGetCurrentUserQueryKey(),
    },
    request: {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    },
  });

  const { data: cart } = useGetCart({
    query: {
      enabled: !!token,
      queryKey: getGetCartQueryKey(),
    },
    request: {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    },
  });

  const cartItems: CartItem[] = cart ?? [];
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AuthContext.Provider value={{ token, user: user ?? null, setToken, logout, cartCount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
