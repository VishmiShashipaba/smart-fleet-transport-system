
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const DEMO_USER = {
  username: "admin",
  email: "admin@smartfleet.com",
  password: "admin123",
  name: "Admin",
};

const STORAGE_KEY = "sf_user";
const USERS_KEY = "sf_registered_users";

function readStorage(key, fallback = null) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStorage(STORAGE_KEY));

  const getRegisteredUsers = () => {
    return readStorage(USERS_KEY, []);
  };

  const login = (username, password) => {
    const identifier = username.trim().toLowerCase();

    // Admin demo login
    if (
      (identifier === DEMO_USER.username ||
        identifier === DEMO_USER.email) &&
      password === DEMO_USER.password
    ) {
      const loggedUser = {
        username: DEMO_USER.username,
        email: DEMO_USER.email,
        name: DEMO_USER.name,
      };

      setUser(loggedUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedUser));
      return true;
    }

    // Registered user login
    const registeredUsers = getRegisteredUsers();

    const account = registeredUsers.find(
      (item) =>
        item.username.toLowerCase() === identifier &&
        item.password === password
    );

    if (!account) return false;

    const loggedUser = {
      username: account.username,
      name: account.username,
    };

    setUser(loggedUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedUser));

    return true;
  };

  const register = (username, password) => {
    const cleanUsername = username.trim();

    if (!cleanUsername || !password) {
      return { success: false, message: "Please fill in all fields." };
    }

    if (cleanUsername.toLowerCase() === DEMO_USER.username) {
      return { success: false, message: "This username is already taken." };
    }

    const registeredUsers = getRegisteredUsers();

    const alreadyExists = registeredUsers.some(
      (item) => item.username.toLowerCase() === cleanUsername.toLowerCase()
    );

    if (alreadyExists) {
      return { success: false, message: "Username already exists." };
    }

    const newUser = {
      username: cleanUsername,
      password,
    };

    const updatedUsers = [...registeredUsers, newUser];

    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return ctx;
}
