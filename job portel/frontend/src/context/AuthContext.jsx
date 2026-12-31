import { createContext, useContext, useEffect, useState } from "react";
import {
  loginUser,
  registerUser,
  getProfile,
  logoutUser,
} from "../api/authApi";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLogin = async () => {
      const token = localStorage.getItem("token");

      if (token) {
        try {
          const data = await getProfile();
          setUser(data);
        } catch {
          localStorage.removeItem("token");
          setUser(null);
        }
      }

      setLoading(false);
    };

    checkLogin();
  }, []);

  const handleLogin = async (userData) => {
    const res = await loginUser(userData);
    localStorage.setItem("token", res.token);
    setUser(res.data);
    return res;
  };

  const handleRegister = async (userData) => {
    const res = await registerUser(userData);
    return res;
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch {

    } finally {
      localStorage.removeItem("token");
      setUser(null);
    }
  };

  const refreshUser = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        handleLogin,
        handleRegister,
        handleLogout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
