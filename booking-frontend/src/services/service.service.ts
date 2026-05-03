// src/services/service.service.ts
import api from './api';

export interface Service {
  id: number;
  ten_dich_vu: string;
  gia: number;
  thoi_gian: number;
  mo_ta: string;
  hinh_anh?: string;
  danh_muc_id: number;
  DANHMUC?: {
    id: number;
    ten_danh_muc: string;
  };
}

export interface Category {
  id: number;
  ten_danh_muc: string;
  trang_thai: string;
  _count?: {
    DICHVU: number;
  };
}

export const serviceService = {
  // ===== SERVICE METHODS =====
  async getAll(params?: { danh_muc_id?: number; chi_nhanh_id?: number; search?: string }) {
    const response = await api.get('/services', { params });
    return response.data;
  },

  async getById(id: number) {
    const response = await api.get(`/services/${id}`);
    return response.data;
  },

  async getByCategory(categoryId: number) {
    const response = await api.get(`/services/category/${categoryId}`);
    return response.data;
  },

  async getByBranch(branchId: number) {
    const response = await api.get(`/services/branch/${branchId}`);
    return response.data;
  },

  async create(data: Partial<Service>) {
    const response = await api.post('/services', data);
    return response.data;
  },

  async update(id: number, data: Partial<Service>) {
    const response = await api.put(`/services/${id}`, data);
    return response.data;
  },

  async delete(id: number) {
    const response = await api.delete(`/services/${id}`);
    return response.data;
  },

  // ===== CATEGORY METHODS =====
  async getCategories() {
    const response = await api.get('/services/categories');
    return response.data;
  },

  async getCategoryById(id: number) {
    const response = await api.get(`/services/categories/${id}`);
    return response.data;
  },

  async createCategory(data: { ten_danh_muc: string }) {
    const response = await api.post('/services/categories', data);
    return response.data;
  },

  async updateCategory(id: number, data: { ten_danh_muc: string }) {
    const response = await api.put(`/services/categories/${id}`, data);
    return response.data;
  },

  async deleteCategory(id: number) {
    const response = await api.delete(`/services/categories/${id}`);
    return response.data;
  }
};