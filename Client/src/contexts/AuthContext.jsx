import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }, []);

  // Validasi sesi token saat inisialisasi aplikasi
  useEffect(() => {
    async function verifyUser() {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        try {
          const res = await authService.getMe();
          if (res?.data) {
            setUser(res.data);
            localStorage.setItem("user", JSON.stringify(res.data));
          }
        } catch (err) {
          // Hanya logout jika server mengembalikan 401 (token benar-benar expired/invalid).
          // Jangan logout jika terjadi network error (server lambat / offline)
          // supaya sesi 7 hari tetap terjaga meskipun browser ditutup dan dibuka kembali.
          const status = err?.response?.status;
          if (status === 401 || status === 403) {
            logout();
          }
          // Untuk error lain (network error, 5xx, dll) biarkan token tetap ada;
          // user masih dianggap login berdasarkan token yang tersimpan di localStorage.
        }
      }
      setLoading(false);
    }

    verifyUser();
  }, [logout]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    if (res?.data?.token) {
      const { token: jwtToken, user: userData } = res.data;
      setToken(jwtToken);
      setUser(userData);
      localStorage.setItem("token", jwtToken);
      localStorage.setItem("user", JSON.stringify(userData));
    }
    return res;
  };

  const register = async (userData) => {
    return await authService.register(userData);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
