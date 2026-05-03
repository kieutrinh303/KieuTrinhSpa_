// src/services/admin.service.ts
import api from './api';

export const adminService = {
  // Dashboard
  async getDashboardStats() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  // Services
  async getAllServices() {
    const response = await api.get('/admin/services');
    return response.data;
  },
  async createService(data: any) {
    const response = await api.post('/admin/services', data);
    return response.data;
  },
  async updateService(id: number, data: any) {
    const response = await api.put(`/admin/services/${id}`, data);
    return response.data;
  },
  async deleteService(id: number) {
    const response = await api.delete(`/admin/services/${id}`);
    return response.data;
  },

  // Branches
  async getAllBranches() {
    const response = await api.get('/admin/branches');
    return response.data;
  },
  async createBranch(data: any) {
    const response = await api.post('/admin/branches', data);
    return response.data;
  },
  async updateBranch(id: number, data: any) {
    const response = await api.put(`/admin/branches/${id}`, data);
    return response.data;
  },
  async deleteBranch(id: number) {
    const response = await api.delete(`/admin/branches/${id}`);
    return response.data;
  },

  // Staff
  async getAllStaff() {
    const response = await api.get('/admin/staff');
    return response.data;
  },
  async createStaff(data: any) {
    const response = await api.post('/admin/staff', data);
    return response.data;
  },
  async updateStaff(id: number, data: any) {
    const response = await api.put(`/admin/staff/${id}`, data);
    return response.data;
  },
  async deleteStaff(id: number) {
    const response = await api.delete(`/admin/staff/${id}`);
    return response.data;
  },

  // Customers
  async getAllCustomers() {
    const response = await api.get('/admin/customers');
    return response.data;
  },

  // Bookings
  async getAllBookings() {
    const response = await api.get('/admin/bookings');
    return response.data;
  },
  async updateBookingStatus(id: number, status: string) {
    const response = await api.put(`/admin/bookings/${id}/status`, { status });
    return response.data;
  },

  // Revenue
  async getRevenueByMonth(year: number, month: number) {
    const response = await api.get('/admin/revenue/monthly', {
      params: { year, month }
    });
    return response.data;
  },
  
};