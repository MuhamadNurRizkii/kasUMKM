import api from "./api";

export const authService = {
  /**
   * Mendaftarkan pengguna baru
   * @param {{ nama: string, username: string, password: string }} data
   */
  register: (data) => api.post("/auth/register", data),

  /**
   * Login pengguna
   * @param {{ username: string, password: string }} data
   */
  login: (data) => api.post("/auth/login", data),

  /**
   * Mengambil data profil user saat ini
   */
  getMe: () => api.get("/auth/me"),
};
