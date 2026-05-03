// src/controllers/customer.controller.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// ============================================
// 1. LẤY THÔNG TIN KHÁCH HÀNG HIỆN TẠI
// ============================================
export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId },
      include: {
        taikhoan: {
          select: {
            email: true,
            avatar_url: true
          }
        }
      }
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khách hàng" });
    }

    res.json({ success: true, data: customer });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// 2. CẬP NHẬT THÔNG TIN KHÁCH HÀNG
// ============================================
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { ho_ten, sdt, gioi_tinh, ngay_sinh } = req.body;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId }
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khách hàng" });
    }

    const updatedCustomer = await prisma.khachhang.update({
      where: { id: customer.id },
      data: {
        ho_ten: ho_ten || undefined,
        sdt: sdt || undefined,
        gioi_tinh: gioi_tinh || undefined,
        ngay_sinh: ngay_sinh ? new Date(ngay_sinh) : undefined
      }
    });

    res.json({ success: true, data: updatedCustomer, message: "Cập nhật thành công" });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// 3. AI: GỢI Ý DỊCH VỤ CÁ NHÂN HÓA (ĐÃ SỬA LỖI)
// ============================================
export const getRecommendations = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.json({ success: true, data: [] });
    }

    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId }
    });

    if (!customer) {
      return res.json({ success: true, data: [] });
    }

    // Lấy lịch sử đặt lịch đã hoàn thành của khách hàng
    const bookingHistory = await prisma.lich_hen.findMany({
      where: {
        khach_hang_id: customer.id,
        trang_thai: "COMPLETED"
      },
      include: {
        dichvu: {
          include: {
            danhmuc: true
          }
        }
      },
      orderBy: { created_at: "desc" },
      take: 10
    });

    // Lấy danh sách danh mục khách hàng đã từng sử dụng (lọc bỏ null)
    const categoryIds: number[] = [];
    for (const booking of bookingHistory) {
      if (booking.dichvu?.danh_muc_id) {
        categoryIds.push(booking.dichvu.danh_muc_id);
      }
    }
    const uniqueCategoryIds = [...new Set(categoryIds)];

    // Lấy danh sách dịch vụ đã đặt (lọc bỏ null)
    const bookedServiceIds: number[] = [];
    for (const booking of bookingHistory) {
      if (booking.dich_vu_id) {
        bookedServiceIds.push(booking.dich_vu_id);
      }
    }

    let recommendations: any[] = [];

    if (uniqueCategoryIds.length > 0) {
      // Gợi ý dịch vụ cùng danh mục (ưu tiên dịch vụ chưa dùng)
      recommendations = await prisma.dichvu.findMany({
        where: {
          danh_muc_id: { in: uniqueCategoryIds },
          trang_thai: "ACTIVE",
          id: { notIn: bookedServiceIds.length > 0 ? bookedServiceIds : [0] }
        },
        take: 4
      });
    }

    // Nếu chưa có lịch sử hoặc không đủ gợi ý, lấy dịch vụ phổ biến nhất
    if (recommendations.length < 3) {
      const popularServices = await prisma.dichvu.findMany({
        where: { trang_thai: "ACTIVE" },
        orderBy: {
          lich_hen: {
            _count: "desc"
          }
        },
        take: 4
      });
      
      // Gộp và loại trùng
      const existingIds = new Set(recommendations.map(s => s.id));
      const newServices = popularServices.filter(s => !existingIds.has(s.id));
      recommendations = [...recommendations, ...newServices].slice(0, 4);
    }

    res.json({ success: true, data: recommendations });
  } catch (error) {
    console.error("Get recommendations error:", error);
    res.json({ success: true, data: [] });
  }
};

// ============================================
// 4. LẤY LỊCH SỬ ĐIỂM THƯỞNG
// ============================================
export const getPointsHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId }
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khách hàng" });
    }

    const pointsHistory = await prisma.diem_thuong_log.findMany({
      where: { khach_hang_id: customer.id },
      include: {
        hoadon: {
          include: {
            lich_hen: {
              include: { dichvu: true }
            }
          }
        }
      },
      orderBy: { created_at: "desc" }
    });

    res.json({ 
      success: true, 
      data: {
        current_points: customer.diem_thuong,
        history: pointsHistory
      }
    });
  } catch (error) {
    console.error("Get points history error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};
