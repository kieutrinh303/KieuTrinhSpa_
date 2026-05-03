// src/services/booking.service.ts
import api from './api';

export interface Booking {
  id: number;
  ma_lich_hen: string;
  khach_hang_id: number;
  dich_vu_id: number;
  chi_nhanh_id: number;
  nhan_vien_id?: number;
  ngay: string;
  gio_bat_dau: string;
  gio_ket_thuc: string;
  trang_thai: string;
  ghi_chu?: string;
  created_at: string;
  dichvu?: {
    ten_dich_vu: string;
    gia: number;
    thoi_gian: number;
  };
  chinhanh?: {
    ten_chi_nhanh: string;
    dia_chi: string;
  };
  nhanvien?: {
    ho_ten: string;
  };
}

export const bookingService = {
  // ===== CREATE BOOKING =====
  async create(data: {
    dich_vu_id: number;
    chi_nhanh_id: number;
    nhan_vien_id?: number;
    ngay: string;
    gio_bat_dau: string;
    ghi_chu?: string;
    voucher_code?: string;
    payment_method?: string;  // ← CHỈ THÊM DÒNG NÀY
    group_id?: string | null; 
  }) {
    const response = await api.post('/bookings', data);
    return response.data;
  },
  

  // ===== GET MY BOOKINGS =====
  async getMyBookings(params?: { status?: string; page?: number; limit?: number }) {
    const response = await api.get('/bookings/my-bookings', { params });
    return response.data;
  },

  // ===== GET BOOKING BY ID =====
  async getById(id: number) {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  // ===== CANCEL BOOKING =====
  async cancel(id: number, ly_do_huy?: string) {
    const response = await api.put(`/bookings/${id}/cancel`, { ly_do_huy });
    return response.data;
  },

  // ===== 1. LẤY DANH SÁCH NHÂN VIÊN RẢNH THEO CHI NHÁNH + DỊCH VỤ =====
  async getAvailableStaff(branchId: number, serviceId: number, date: string) {
    if (!date) {
      console.error('Date is required for getAvailableStaff');
      throw new Error('Vui lòng chọn ngày');
    }
    
    console.log('API Call:', `/branches/available-staff?branch_id=${branchId}&service_id=${serviceId}&date=${date}`);
    
    const response = await api.get('/branches/available-staff', {
      params: { 
        branch_id: branchId, 
        service_id: serviceId, 
        date: date 
      }
    });
    
    return response.data;
  },

  // ===== 2. LẤY KHUNG GIỜ TRỐNG CỦA NHÂN VIÊN =====
  async getAvailableTimeSlots(staffId: number, date: string, serviceId: number) {
    const response = await api.get(`/staff/${staffId}/available-slots`, {
      params: { date, service_id: serviceId }
    });
    return response.data;
  },

  // ===== 3. KIỂM TRA TRÙNG LỊCH TRƯỚC KHI ĐẶT =====
  async checkConflict(data: {
    nhan_vien_id: number;
    ngay: string;
    gio_bat_dau: string;
    gio_ket_thuc: string;
    exclude_booking_id?: number;
  }) {
    const response = await api.post('/bookings/check-conflict', data);
    return response.data;
  },

  // ===== 4. GỢI Ý KHUNG GIỜ THÔNG MINH (AI) =====
  async getSmartTimeSuggestions(serviceId: number, branchId: number, date: string) {
    const response = await api.get('/bookings/smart-times', {
      params: { service_id: serviceId, branch_id: branchId, date }
    });
    return response.data;
  },

  // ===== LẤY DANH SÁCH CHI NHÁNH CÓ DỊCH VỤ =====
  async getAllBranches() {
    const response = await api.get('/branches');
    return response.data;
  },
  
  async getBranchesByService(serviceId: number) {
    return this.getAllBranches();
  },

  // ===== TÍNH TOÁN GIÁ SAU KHI ÁP DỤNG VOUCHER =====
  async calculatePrice(data: {
    dich_vu_id: number;
    voucher_code?: string;
    diem_su_dung?: number;
  }) {
    const response = await api.post('/bookings/calculate-price', data);
    return response.data;
  }
};