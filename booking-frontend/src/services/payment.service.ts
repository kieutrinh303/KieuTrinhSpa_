import api from "./api";

export const paymentService = {
  // Lấy thông tin thanh toán theo booking id
  async getPaymentByBookingId(bookingId: number) {
    const response = await api.get(`/payments/booking/${bookingId}`);
    return response.data;
  },

  // Tạo thanh toán MOMO
  async createMomoPayment(bookingId: number) {
    const response = await api.post("/payments/momo/create", {
      booking_id: bookingId,
    });
    return response.data;
  },

  // Thanh toán tiền mặt
  async processCashPayment(bookingId: number) {
    const response = await api.post("/payments/cash", {
      booking_id: bookingId,
    });
    return response.data;
  },

  // ===== THÊM API NÀY (TÙY CHỌN, KHÔNG BẮT BUỘC) =====
  // Cập nhật trạng thái thanh toán
  async updatePaymentStatus(paymentId: number, status: string) {
    const response = await api.put(`/payments/${paymentId}/status`, {
      trang_thai: status,
    });
    return response.data;
  },
  // Thanh toán thẻ ATM
  async createCardPayment(bookingId: number) {
  const response = await api.post('/payments/card/create', { booking_id: bookingId });
  return response.data;
},

};
