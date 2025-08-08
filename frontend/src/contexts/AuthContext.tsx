"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { api, type User } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  signup: (
    email: string,
    password: string,
    name: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem("auth_token");
    if (token) {
      // You could validate the token here by calling an API endpoint
      // For now, we'll just set loading to false
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await api.login({ email, password });

      if (response.error) {
        // Handle different error formats
        let errorMessage = "Login failed";
        if (typeof response.error === "string") {
          errorMessage = response.error;
        } else if (
          typeof response.error === "object" &&
          response.error !== null
        ) {
          // Handle Pydantic validation errors or other object errors
          const errorObj = response.error as any;
          if (errorObj.detail) {
            errorMessage = String(errorObj.detail);
          } else if (errorObj.msg) {
            errorMessage = String(errorObj.msg);
          } else if (Array.isArray(errorObj) && errorObj.length > 0) {
            // Handle array of validation errors
            errorMessage = errorObj
              .map((err: any) => err.msg || err.message || String(err))
              .join(", ");
          } else {
            errorMessage = "Login failed - invalid credentials";
          }
        }
        return { success: false, error: errorMessage };
      }

      if (response.data) {
        setUser(response.data.user);
        return { success: true };
      }

      return { success: false, error: "Login failed" };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: "Network error" };
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    try {
      const response = await api.signup({ email, password, name });

      if (response.error) {
        // Handle different error formats
        let errorMessage = "Signup failed";
        if (typeof response.error === "string") {
          errorMessage = response.error;
        } else if (
          typeof response.error === "object" &&
          response.error !== null
        ) {
          // Handle Pydantic validation errors or other object errors
          const errorObj = response.error as any;
          if (errorObj.detail) {
            errorMessage = String(errorObj.detail);
          } else if (errorObj.msg) {
            errorMessage = String(errorObj.msg);
          } else if (Array.isArray(errorObj) && errorObj.length > 0) {
            // Handle array of validation errors
            errorMessage = errorObj
              .map((err: any) => err.msg || err.message || String(err))
              .join(", ");
          } else {
            errorMessage = "Signup failed - please check your information";
          }
        }
        return { success: false, error: errorMessage };
      }

      if (response.data) {
        setUser(response.data.user);
        return { success: true };
      }

      return { success: false, error: "Signup failed" };
    } catch (error) {
      console.error("Signup error:", error);
      return { success: false, error: "Network error" };
    }
  };

  const logout = () => {
    api.logout();
    setUser(null);
  };

  const value = {
    user,
    login,
    signup,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
