// src/controllers/voucher.controller.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// Áp dụng voucher
export const applyVoucher = async (req: Request, res: Response) => {
  try {
    const { code, service_id, total_amount } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập mã voucher' });
    }
    // ✅ THÊM: Kiểm tra total_amount hợp lệ
    const tongTien = Number(total_amount);
    if (isNaN(tongTien) || tongTien <= 0) {
      return res.status(400).json({ success: false, message: 'Số tiền đơn hàng không hợp lệ' });
    }

    const voucher = await prisma.voucher.findFirst({
      where: {
        ma_voucher: code,
        trang_thai: 'ACTIVE',
        ngay_bat_dau: { lte: new Date() },
        ngay_ket_thuc: { gte: new Date() },
      },
      include: { voucher_dichvu: true }
    });

    if (!voucher) {
      return res.status(400).json({ success: false, message: 'Mã voucher không tồn tại hoặc đã hết hạn' });
    }

    // Kiểm tra voucher có áp dụng cho dịch vụ này không
    if (service_id && voucher.voucher_dichvu.length > 0) {
      const isApplied = voucher.voucher_dichvu.some(vd => vd.dich_vu_id === service_id);
      if (!isApplied) {
        return res.status(400).json({ success: false, message: 'Mã voucher không áp dụng cho dịch vụ này' });
      }
    }

    const soLuong = voucher.so_luong ?? 0;
    const daSuDung = voucher.da_su_dung ?? 0;
    
    if (soLuong > 0 && daSuDung >= soLuong) {
      return res.status(400).json({ success: false, message: 'Mã voucher đã hết lượt sử dụng' });
    }

    const donHangToiThieu = voucher.don_hang_toi_thieu ?? 0;
    if (donHangToiThieu > 0 && (total_amount || 0) < donHangToiThieu) {
      return res.status(400).json({ 
        success: false, 
        message: `Đơn hàng tối thiểu ${donHangToiThieu.toLocaleString()}đ để áp dụng voucher này` 
      });
    }

    let discount = 0;
    const giaTri = voucher.gia_tri ?? 0;
    
    if (voucher.loai_giam === 'PERCENT') {
      discount = Math.floor(tongTien * giaTri / 100);
      const giamToiDa = voucher.giam_toi_da ?? 0;
      if (giamToiDa > 0 && discount > giamToiDa) {
        discount = giamToiDa;
      }
    } else {
      discount = Math.min(giaTri, tongTien);
    }

    res.json({
      success: true,
      discount: discount,
      voucher: {
        id: voucher.id,
        ma_voucher: voucher.ma_voucher,
        ten_voucher: voucher.ten_voucher,
        loai_giam: voucher.loai_giam,
        gia_tri: voucher.gia_tri
      }
    });
  } catch (error) {
    console.error('Apply voucher error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// Lấy danh sách voucher khả dụng (có thể lọc theo service_id)
export const getAvailableVouchers = async (req: Request, res: Response) => {
  try {
    const { service_id } = req.query;

    const vouchers = await prisma.voucher.findMany({
      where: {
        trang_thai: 'ACTIVE',
        ngay_bat_dau: { lte: new Date() },
        ngay_ket_thuc: { gte: new Date() },
      },
      include: { voucher_dichvu: true },
    });

    // Lọc voucher còn số lượng
    let availableVouchers = vouchers.filter(v => {
      const soLuong = v.so_luong ?? 0;
      const daSuDung = v.da_su_dung ?? 0;
      return soLuong === 0 || daSuDung < soLuong;
    });

    // Lọc theo dịch vụ nếu có
    if (service_id) {
      const serviceIdNum = parseInt(service_id as string);
      // ✅ THÊM: kiểm tra NaN
      if (!isNaN(serviceIdNum)) {
        availableVouchers = availableVouchers.filter(v => {
          if (v.voucher_dichvu.length === 0) return true;
          return v.voucher_dichvu.some(vd => vd.dich_vu_id === serviceIdNum);
        });
      }
    }
    res.json({ success: true, data: availableVouchers });
  } catch (error) {
    console.error('Get vouchers error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};