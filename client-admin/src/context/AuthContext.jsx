
import { createContext, useContext, useState } from "react";
import axios from "axios";

const AuthContext = createContext(null);

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sf_user")) || null;
    } catch {
      return null;
    }
  });

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email: email.trim().toLowerCase(),
        password,
      });

      const { token, user: loggedUser } = response.data;

      if (loggedUser.role !== "admin") {
        return {
          success: false,
          message: "Access denied. Admin account required.",
        };
      }

      localStorage.setItem("sf_token", token);
      localStorage.setItem("sf_user", JSON.stringify(loggedUser));

      setUser(loggedUser);

      return { success: true };
    } catch (error) {
      console.error("Admin login error:", error);

      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Unable to connect to the backend server.",
      };
    }
  };

  const logout = () => {
    localStorage.removeItem("sf_token");
    localStorage.removeItem("sf_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user && user.role === "admin",
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
