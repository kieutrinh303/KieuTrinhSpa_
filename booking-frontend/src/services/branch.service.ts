// src/services/branch.service.ts
import api from './api';

export interface Branch {
  id: number;
  ten_chi_nhanh: string;
  dia_chi: string;
  sdt?: string;
  email?: string;
  gio_mo_cua?: string;
  gio_dong_cua?: string;
  lat?: number;
  lng?: number;
  trang_thai?: string;
}

export const branchService = {
  // ===== LẤY TẤT CẢ CHI NHÁNH =====
  async getAll() {
    const response = await api.get('/branches');
    return response.data;
  },

  // ===== LẤY CHI NHÁNH THEO ID =====
  async getById(id: number) {
    const response = await api.get(`/branches/${id}`);
    return response.data;
  },

  // ===== LẤY NHÂN VIÊN RẢNH (CÁCH 1: DÙNG QUERY PARAMS) =====
  // Dùng cho: /branches/available-staff?branch_id=...&service_id=...&date=...
  async getAvailableStaff(branchId: number, serviceId?: number, date?: string, time?: string) {
    console.log('Calling API: /branches/available-staff', { branch_id: branchId, service_id: serviceId, date, time });
    const response = await api.get('/branches/available-staff', {
      params: { branch_id: branchId, service_id: serviceId, date, time }
    });
    console.log('API Response:', response.data);
    return response.data;
  },

  // ===== LẤY NHÂN VIÊN RẢNH THEO BRANCH_ID (CÁCH 2: DÙNG PATH PARAM) =====
  // Dùng cho: /branches/:branchId/available-staff?service_id=...&date=...
  async getAvailableStaffByBranch(branchId: number, serviceId?: number, date?: string, time?: string) {
    console.log('Calling API: /branches/${branchId}/available-staff', { service_id: serviceId, date, time });
    const response = await api.get(`/branches/${branchId}/available-staff`, {
      params: { service_id: serviceId, date, time }
    });
    console.log('API Response:', response.data);
    return response.data;
  },

  // ===== LẤY NHÂN VIÊN RẢNH THEO NGÀY (CHO ĐẶT LỊCH) =====
  // Dùng cho: /branches/available-staff?branch_id=...&service_id=...&date=...
  async getAvailableStaffByDate(branchId: number, serviceId: number, date: string) {
    console.log('Calling API: /branches/available-staff (by date)', { branch_id: branchId, service_id: serviceId, date });
    const response = await api.get('/branches/available-staff', {
      params: { branch_id: branchId, service_id: serviceId, date }
    });
    console.log('API Response:', response.data);
    return response.data;
  },

  // ===== CẬP NHẬT CHI NHÁNH =====
  async update(id: number, data: Partial<Branch>) {
    const response = await api.put(`/branches/${id}`, data);
    return response.data;
  },

  // ===== XÓA CHI NHÁNH =====
  async delete(id: number) {
    const response = await api.delete(`/branches/${id}`);
    return response.data;
  },

  // ===== THÊM CHI NHÁNH MỚI =====
  async create(data: Partial<Branch>) {
    const response = await api.post('/branches', data);
    return response.data;
  }
};