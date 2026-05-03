// D:/booking-system/booking-frontend/src/services/auth.service.ts
import api from './api';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  ho_ten: string;
  sdt?: string;
  dia_chi?: string;
  gioi_tinh?: string;
  ngay_sinh?: string;
}

export const authService = {
  // ĐĂNG NHẬP
  async login(data: LoginData) {
    try {
      const response = await api.post('/auth/login', data);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      console.error('Login service error:', error);
      throw error;
    }
  },

  // ĐĂNG KÝ
  async register(data: RegisterData) {
    try {
      const response = await api.post('/auth/register', data);
      return response.data;
    } catch (error) {
      console.error('Register service error:', error);
      throw error;
    }
  },

  // ĐĂNG XUẤT
  async logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // LẤY PROFILE
  async getProfile() {
    try {
      const response = await api.get('/auth/profile');
      return response.data;
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  },

  // CẬP NHẬT PROFILE
  async updateProfile(data: Partial<RegisterData>) {
    try {
      const response = await api.put('/auth/profile', data);
      return response.data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },

  // ĐỔI MẬT KHẨU
  async changePassword(old_password: string, new_password: string) {
    try {
      const response = await api.put('/auth/change-password', { old_password, new_password });
      return response.data;
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  },

  // LẤY USER HIỆN TẠI TỪ LOCALSTORAGE
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }
};