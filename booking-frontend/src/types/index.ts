// src/types/index.ts
export interface User {
  id: number;
  email: string;
  role: 'ADMIN' | 'NHAN_VIEN' | 'KHACH_HANG';
  info?: {
    id: number;
    ho_ten: string;
    sdt?: string;
    dia_chi?: string;
    diem_thuong?: number;
    gioi_tinh?: string;
    ngay_sinh?: string;
    chi_nhanh_id?: number; 
  };
}

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  data?: T;
  error?: string;
}