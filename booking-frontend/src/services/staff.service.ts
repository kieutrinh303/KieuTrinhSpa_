// D:/booking-system/booking-frontend/src/services/staff.service.ts
import api from './api';

export const staffService = {
  // Lấy lịch hẹn theo ngày (dùng trong Dashboard)
  async getMySchedule(date?: string) {
    const response = await api.get('/staff/schedule', { params: { date } });
    return response.data;
  },

  // Cập nhật trạng thái lịch hẹn
  async updateBookingStatus(bookingId: number, status: string) {
    const response = await api.put(`/staff/bookings/${bookingId}/status`, { trang_thai: status });
    return response.data;
  },

  // Lấy lịch hẹn hôm nay
  async getTodayBookings() {
    const response = await api.get('/staff/today-bookings');
    return response.data;
  },

  // Lấy tất cả lịch hẹn của nhân viên
  async getMyBookings() {
    const response = await api.get('/staff/my-bookings');
    return response.data;
  }
};