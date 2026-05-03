// src/services/review.service.ts
import api from './api';

export interface Review {
  id: number;
  lich_hen_id: number;
  so_sao: number;
  noi_dung: string;
  hinh_anh?: string;        // ✅ Thêm trường hình ảnh
  created_at: string;
  KHACHHANG?: {
    ho_ten: string;
  };
}

export const reviewService = {
  // ✅ Sửa: thêm hinh_anh (tùy chọn)
  async create(data: { lich_hen_id: number; so_sao: number; noi_dung: string; hinh_anh?: string }) {
    const response = await api.post('/reviews', data);
    return response.data;
  },

  async getByService(serviceId: number) {
    const response = await api.get(`/reviews/service/${serviceId}`);
    return response.data;
  },

  // ✅ Thêm hàm lấy đánh giá theo lịch hẹn (nếu cần)
  async getByBooking(bookingId: number) {
    const response = await api.get(`/reviews/booking/${bookingId}`);
    return response.data;
  },

  // ✅ Thêm hàm lấy đánh giá của tôi (nếu cần)
  async getMyReviews(page?: number, limit?: number) {
    const response = await api.get('/reviews/my-reviews', { params: { page, limit } });
    return response.data;
  },

  // ✅ Thêm hàm cập nhật đánh giá
  async update(id: number, data: { so_sao?: number; noi_dung?: string; hinh_anh?: string }) {
    const response = await api.put(`/reviews/${id}`, data);
    return response.data;
  },

  // ✅ Thêm hàm xóa đánh giá
  async delete(id: number) {
    const response = await api.delete(`/reviews/${id}`);
    return response.data;
  }
};