// src/controllers/review.controller.ts
import { Request, Response } from "express";
import prisma from "../utils/prisma";

/**
 * Tạo đánh giá mới cho lịch hẹn đã hoàn thành
 */
export const createReview = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { lich_hen_id, so_sao, noi_dung, hinh_anh } = req.body; // ✅ gộp hinh_anh

    // Kiểm tra đăng nhập
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: "Vui lòng đăng nhập để thực hiện chức năng này" 
      });
    }

    // Validate input
    if (!lich_hen_id) {
      return res.status(400).json({ 
        success: false,
        message: "Mã lịch hẹn không được để trống" 
      });
    }

    if (!so_sao) {
      return res.status(400).json({ 
        success: false,
        message: "Vui lòng chọn số sao đánh giá" 
      });
    }

    const rating = Number(so_sao);
    if (isNaN(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ 
        success: false,
        message: "Số sao đánh giá phải từ 1 đến 5" 
      });
    }

    // Tìm thông tin khách hàng từ account_id
    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId },
    });

    if (!customer) {
      return res.status(404).json({ 
        success: false,
        message: "Không tìm thấy thông tin khách hàng" 
      });
    }

    // Kiểm tra lịch hẹn
    const booking = await prisma.lich_hen.findUnique({
      where: { id: Number(lich_hen_id) },
      include: { 
        danhgia: true 
      },
    });

    if (!booking) {
      return res.status(404).json({ 
        success: false,
        message: "Không tìm thấy lịch hẹn" 
      });
    }

    // Kiểm tra quyền đánh giá
    if (booking.khach_hang_id !== customer.id) {
      return res.status(403).json({ 
        success: false,
        message: "Bạn không có quyền đánh giá lịch hẹn này" 
      });
    }

    // Kiểm tra trạng thái lịch hẹn
    if (booking.trang_thai !== "COMPLETED") {
      return res.status(400).json({ 
        success: false,
        message: "Chỉ có thể đánh giá lịch hẹn đã hoàn thành" 
      });
    }

    // Kiểm tra đã đánh giá chưa
    if (booking.danhgia) {
      return res.status(400).json({ 
        success: false,
        message: "Lịch hẹn này đã được đánh giá trước đó" 
      });
    }

    // ✅ Tạo đánh giá mới (chỉ 1 lần, có hinh_anh)
    const review = await prisma.danhgia.create({
      data: {
        lich_hen_id: booking.id,
        khach_hang_id: customer.id,
        so_sao: rating,
        noi_dung: noi_dung?.trim() || null,
        hinh_anh: hinh_anh || null, // ✅ lưu đường dẫn ảnh
      },
      include: {
        khachhang: {
          select: {
            ho_ten: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Đánh giá thành công",
      data: review,
    });

  } catch (error) {
    console.error("Create review error:", error);
    return res.status(500).json({ 
      success: false,
      message: "Đã có lỗi xảy ra, vui lòng thử lại sau" 
    });
  }
};
/**
 * Lấy danh sách đánh giá theo lịch hẹn (hoặc có thể lọc theo dịch vụ qua LICH_HEN)
 */
export const getReviews = async (req: Request, res: Response) => {
  try {
    const { serviceId, customerId, page = 1, limit = 10 } = req.query;

    // Xây dựng điều kiện where
    let whereClause: any = {};

    // Nếu có serviceId, tìm qua bảng LICH_HEN
    if (serviceId) {
      whereClause.LICH_HEN = {
        dich_vu_id: Number(serviceId)
      };
    }

    // Nếu có customerId
    if (customerId) {
      whereClause.khach_hang_id = Number(customerId);
    }

    // Phân trang
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Lấy danh sách đánh giá
    const reviews = await prisma.danhgia.findMany({
      where: whereClause,
      include: {
        khachhang: {
          select: {
            id: true,
            ho_ten: true,
          },
        },
        lich_hen: {
          select: {
            id: true,
            ngay: true,
            dichvu: {
              select: {
                id: true,
                ten_dich_vu: true,
              },
            },
            chinhanh: {
              select: {
                id: true,
                ten_chi_nhanh: true,
              },
            },
          },
        },
      },
      orderBy: { created_at: "desc" },
      skip,
      take: limitNum,
    });

    // Đếm tổng số
    const total = await prisma.danhgia.count({
      where: whereClause,
    });

    // Tính toán thống kê nếu có serviceId
    let summary = null;
    if (serviceId) {
      const allReviews = await prisma.danhgia.findMany({
        where: {
          lich_hen: {
            dich_vu_id: Number(serviceId)
          }
        },
        select: { so_sao: true },
      });

      const totalRating = allReviews.reduce((sum, r) => sum + (r.so_sao || 0), 0);
      const average = allReviews.length > 0 ? totalRating / allReviews.length : 0;

      const distribution = {
        1: allReviews.filter(r => r.so_sao === 1).length,
        2: allReviews.filter(r => r.so_sao === 2).length,
        3: allReviews.filter(r => r.so_sao === 3).length,
        4: allReviews.filter(r => r.so_sao === 4).length,
        5: allReviews.filter(r => r.so_sao === 5).length,
      };

      summary = {
        total: allReviews.length,
        average: Number(average.toFixed(1)),
        distribution,
      };
    }

    return res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
        summary,
      },
    });

  } catch (error) {
    console.error("Get reviews error:", error);
    return res.status(500).json({ 
      success: false,
      message: "Đã có lỗi xảy ra, vui lòng thử lại sau" 
    });
  }
};

/**
 * Lấy đánh giá theo ID
 */
export const getReviewById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const reviewId = Number(id);
    if (isNaN(reviewId)) {
      return res.status(400).json({ 
        success: false,
        message: "Mã đánh giá không hợp lệ" 
      });
    }

    const review = await prisma.danhgia.findUnique({
      where: { id: reviewId },
      include: {
        khachhang: {
          select: {
            id: true,
            ho_ten: true,
          },
        },
        lich_hen: {
          select: {
            id: true,
            ngay: true,
            dichvu: {
              select: {
                id: true,
                ten_dich_vu: true,
                gia: true,
              },
            },
            chinhanh: {
              select: {
                id: true,
                ten_chi_nhanh: true,
                dia_chi: true,
              },
            },
            nhanvien: {
              select: {
                id: true,
                ho_ten: true,
              },
            },
          },
        },
      },
    });

    if (!review) {
      return res.status(404).json({ 
        success: false,
        message: "Không tìm thấy đánh giá" 
      });
    }

    return res.json({
      success: true,
      data: review,
    });

  } catch (error) {
    console.error("Get review error:", error);
    return res.status(500).json({ 
      success: false,
      message: "Đã có lỗi xảy ra, vui lòng thử lại sau" 
    });
  }
};

/**
 * Lấy đánh giá theo lịch hẹn
 */
export const getReviewByBooking = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;

    const bookingIdNum = Number(bookingId);
    if (isNaN(bookingIdNum)) {
      return res.status(400).json({ 
        success: false,
        message: "Mã lịch hẹn không hợp lệ" 
      });
    }

    const review = await prisma.danhgia.findUnique({
      where: { lich_hen_id: bookingIdNum },
      include: {
        khachhang: {
          select: {
            id: true,
            ho_ten: true,
          },
        },
      },
    });

    return res.json({
      success: true,
      data: review, // Có thể là null nếu chưa có đánh giá
    });

  } catch (error) {
    console.error("Get review by booking error:", error);
    return res.status(500).json({ 
      success: false,
      message: "Đã có lỗi xảy ra, vui lòng thử lại sau" 
    });
  }
};

/**
 * Lấy đánh giá của khách hàng hiện tại
 */
export const getMyReviews = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { page = 1, limit = 10 } = req.query;

    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: "Vui lòng đăng nhập" 
      });
    }

    // Tìm khách hàng
    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId },
    });

    if (!customer) {
      return res.status(404).json({ 
        success: false,
        message: "Không tìm thấy thông tin khách hàng" 
      });
    }

    // Phân trang
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Lấy danh sách đánh giá của khách hàng
    const reviews = await prisma.danhgia.findMany({
      where: {
        khach_hang_id: customer.id,
      },
      include: {
        lich_hen: {
          select: {
            id: true,
            ngay: true,
            dichvu: {
              select: {
                id: true,
                ten_dich_vu: true,
                gia: true,
              },
            },
            chinhanh: {
              select: {
                id: true,
                ten_chi_nhanh: true,
              },
            },
          },
        },
      },
      orderBy: { created_at: "desc" },
      skip,
      take: limitNum,
    });

    // Đếm tổng số
    const total = await prisma.danhgia.count({
      where: {
        khach_hang_id: customer.id,
      },
    });

    return res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });

  } catch (error) {
    console.error("Get my reviews error:", error);
    return res.status(500).json({ 
      success: false,
      message: "Đã có lỗi xảy ra, vui lòng thử lại sau" 
    });
  }
};

/**
 * Cập nhật đánh giá
 */
export const updateReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;
    const { so_sao, noi_dung } = req.body;

    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: "Vui lòng đăng nhập" 
      });
    }

    const reviewId = Number(id);
    if (isNaN(reviewId)) {
      return res.status(400).json({ 
        success: false,
        message: "Mã đánh giá không hợp lệ" 
      });
    }

    // Validate số sao nếu có
    if (so_sao) {
      const rating = Number(so_sao);
      if (isNaN(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ 
          success: false,
          message: "Số sao đánh giá phải từ 1 đến 5" 
        });
      }
    }

    // Tìm khách hàng
    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId },
    });

    if (!customer) {
      return res.status(404).json({ 
        success: false,
        message: "Không tìm thấy thông tin khách hàng" 
      });
    }

    // Tìm đánh giá
    const review = await prisma.danhgia.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      return res.status(404).json({ 
        success: false,
        message: "Không tìm thấy đánh giá" 
      });
    }

    // Kiểm tra quyền sửa
    if (review.khach_hang_id !== customer.id) {
      return res.status(403).json({ 
        success: false,
        message: "Bạn không có quyền sửa đánh giá này" 
      });
    }

    // Cập nhật đánh giá
    const updatedReview = await prisma.danhgia.update({
      where: { id: reviewId },
      data: {
        so_sao: so_sao ? Number(so_sao) : review.so_sao,
        noi_dung: noi_dung !== undefined ? noi_dung?.trim() || null : review.noi_dung,
      },
      include: {
        khachhang: {
          select: {
            ho_ten: true,
          },
        },
      },
    });

    return res.json({
      success: true,
      message: "Cập nhật đánh giá thành công",
      data: updatedReview,
    });

  } catch (error) {
    console.error("Update review error:", error);
    return res.status(500).json({ 
      success: false,
      message: "Đã có lỗi xảy ra, vui lòng thử lại sau" 
    });
  }
};

/**
 * Xóa đánh giá (Admin hoặc chính khách hàng)
 */
export const deleteReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;
    const userRole = (req as any).user?.role;

    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: "Vui lòng đăng nhập" 
      });
    }

    const reviewId = Number(id);
    if (isNaN(reviewId)) {
      return res.status(400).json({ 
        success: false,
        message: "Mã đánh giá không hợp lệ" 
      });
    }

    // Tìm đánh giá
    const review = await prisma.danhgia.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      return res.status(404).json({ 
        success: false,
        message: "Không tìm thấy đánh giá" 
      });
    }

    // Kiểm tra quyền xóa
    if (userRole !== "ADMIN") {
      const customer = await prisma.khachhang.findUnique({
        where: { account_id: userId },
      });

      if (!customer || review.khach_hang_id !== customer.id) {
        return res.status(403).json({ 
          success: false,
          message: "Bạn không có quyền xóa đánh giá này" 
        });
      }
    }

    // Xóa đánh giá
    await prisma.danhgia.delete({
      where: { id: reviewId },
    });

    return res.json({
      success: true,
      message: "Xóa đánh giá thành công",
    });

  } catch (error) {
    console.error("Delete review error:", error);
    return res.status(500).json({ 
      success: false,
      message: "Đã có lỗi xảy ra, vui lòng thử lại sau" 
    });
  }
};