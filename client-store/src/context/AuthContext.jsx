
import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sf_store_user")) || null;
    } catch {
      return null;
    }
  });

  // Store user registration
  const signup = async (formData) => {
    try {
      const response = await api.post("/auth/register", {
        name: formData.name,
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        storeName: formData.storeName,
      });

      return {
        success: true,
        message: response.data.message || "Registration successful.",
      };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Unable to connect to the backend server.",
      };
    }
  };

  // Store user login
  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const { token, user: loggedUser } = response.data;

      if (loggedUser.role !== "store") {
        return {
          success: false,
          message: "Access denied. Store account required.",
        };
      }

      localStorage.setItem("sf_store_token", token);
      localStorage.setItem("sf_store_user", JSON.stringify(loggedUser));

      setUser(loggedUser);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Unable to connect to the backend server.",
      };
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("sf_store_token");
    localStorage.removeItem("sf_store_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        signup,
        login,
        logout,
        isAuthenticated: !!user && user.role === "store",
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
