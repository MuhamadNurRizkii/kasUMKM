import api from "./api";

/**
 * Transaction Service - wraps CRUD API calls for transactions.
 * All functions return the axios promise (already transformed to response data by interceptor).
 */
export const transactionService = {
  /**
   * Get list of transactions with optional query params.
   * params may include: page, limit, q (search), jenis (type), bulan (month).
   */
  getAll: (params = {}) => {
    return api.get("/transaksi", { params });
  },
  /**
   * Get single transaction by ID.
   */
  getById: (id) => {
    return api.get(`/transaksi/${id}`);
  },
  /**
   * Create a new transaction.
   * payload should contain: id_kategori, tanggal_transaksi, keterangan, nominal
   */
  create: (payload) => {
    return api.post("/transaksi", payload);
  },
  /**
   * Update an existing transaction.
   */
  update: (id, payload) => {
    return api.put(`/transaksi/${id}`, payload);
  },
  /**
   * Delete a transaction.
   */
  delete: (id) => {
    return api.delete(`/transaksi/${id}`);
  },
};