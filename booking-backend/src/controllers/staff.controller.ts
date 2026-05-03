import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { format } from 'date-fns';
// ============================================
// LẤY LỊCH HẸN CỦA NHÂN VIÊN (THEO NGÀY)
// ============================================
export const getMySchedule = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { date } = req.query;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const staff = await prisma.nhanvien.findUnique({
      where: { account_id: userId }
    });

    if (!staff) {
      return res.status(404).json({ success: false, message: "Không tìm thấy nhân viên" });
    }

    const targetDate = date ? new Date(date as string) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const bookings = await prisma.lich_hen.findMany({
      where: {
        nhan_vien_id: staff.id,
        ngay: { gte: startOfDay, lte: endOfDay },
        trang_thai: { notIn: ["CANCELLED"] }
      },
      include: {
        khachhang: true,
        dichvu: true,
        chinhanh: true,
        hoadon: true
      },
      orderBy: { ngay: "asc" }
    });

    // Format giờ bắt đầu/kết thúc nếu thiếu, xử lý ngay null
    const formattedBookings = bookings.map(b => {
      const bookingDate = b.ngay; // có thể là null
      const duration = b.dichvu?.thoi_gian || 60;
      const startTime = b.gio_bat_dau || (bookingDate ? bookingDate.toTimeString().slice(0,5) : '?');
      let endTime = b.gio_ket_thuc;
      if (!endTime && bookingDate) {
        const endDate = new Date(bookingDate.getTime() + duration * 60000);
        endTime = endDate.toTimeString().slice(0,5);
      }
      return {
        ...b,
        gio_bat_dau: startTime,
        gio_ket_thuc: endTime || '?'
      };
    });

    res.json({ success: true, data: formattedBookings });
  } catch (error) {
    console.error("Get schedule error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// CẬP NHẬT TRẠNG THÁI LỊCH HẸN (NHÂN VIÊN)
// ============================================
export const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { trang_thai } = req.body;
    const userId = (req as any).user?.id;
    const bookingId = parseInt(id);

    const staff = await prisma.nhanvien.findUnique({
      where: { account_id: userId }
    });

    if (!staff) {
      return res.status(404).json({ success: false, message: "Không tìm thấy nhân viên" });
    }

    const booking = await prisma.lich_hen.findFirst({
      where: {
        id: bookingId,
        nhan_vien_id: staff.id
      },
      include: {
        dichvu: true,
        khachhang: true,
        hoadon: true
      }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: "Không tìm thấy lịch hẹn" });
    }

    // Kiểm tra trạng thái hiện tại có null không
    if (!booking.trang_thai) {
      return res.status(400).json({ success: false, message: "Trạng thái lịch hẹn không xác định" });
    }

    // Validation luồng trạng thái hợp lệ
    const validTransitions: Record<string, string[]> = {
      'CONFIRMED': ['IN_PROGRESS', 'CANCELLED'],
      'IN_PROGRESS': ['COMPLETED'],
      'COMPLETED': [],
      'CANCELLED': []
    };
    
    if (!validTransitions[booking.trang_thai]?.includes(trang_thai)) {
      return res.status(400).json({
        success: false,
        message: `Không thể chuyển từ trạng thái ${booking.trang_thai} sang ${trang_thai}`
      });
    }

    let diem_tich_luy = 0;

    if (trang_thai === "COMPLETED" && booking.trang_thai !== "COMPLETED") {
      // Tích điểm cho khách hàng (10% giá trị dịch vụ, tối thiểu 10, tối đa 500)
      const customerPoints = Math.floor((booking.dichvu?.gia || 0) / 10000) * 10;
      const finalPoints = Math.min(500, Math.max(10, customerPoints));

      await prisma.khachhang.update({
        where: { id: booking.khach_hang_id! },
        data: { diem_thuong: { increment: finalPoints } }
      });

      // Ghi log tích điểm
      await prisma.diem_thuong_log.create({
        data: {
          khach_hang_id: booking.khach_hang_id!,
          loai: "CONG",
          so_diem: finalPoints,
          mo_ta: `Tích điểm từ dịch vụ ${booking.dichvu?.ten_dich_vu}`
        }
      });

      // Tích điểm cho nhân viên (nếu có cột diem_thuong)
      diem_tich_luy = Math.floor((booking.dichvu?.gia || 0) / 2000);
      try {
        await prisma.nhanvien.update({
          where: { id: staff.id },
          data: { diem_thuong: { increment: diem_tich_luy } }
        });
      } catch (error) {
        console.log("⚠️ Không thể cập nhật điểm cho nhân viên (cột diem_thuong có thể chưa tồn tại)");
      }

      // Cập nhật hóa đơn thành PAID nếu chưa
      if (booking.hoadon && booking.hoadon.trang_thai !== 'PAID') {
        await prisma.hoadon.update({
          where: { id: booking.hoadon.id },
          data: { trang_thai: 'PAID' }
        });
      }
    }

    const updatedBooking = await prisma.lich_hen.update({
      where: { id: bookingId },
      data: { trang_thai }
    });

    res.json({
      success: true,
      message: "Cập nhật trạng thái thành công",
      data: { ...updatedBooking, diem_tich_luy }
    });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};
// ============================================
// LẤY THÔNG TIN SLOT TỔNG QUAN CHO NHÂN VIÊN
// (Chỉ hiển thị số lượng, không hiển thị chi tiết)
// ============================================
export const getBranchSlots = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const userRole = (req as any).user?.role;
    let { start_date, end_date } = req.query; // Không cần branch_id từ query

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const staff = await prisma.nhanvien.findFirst({
      where: { account_id: userId },
      select: { chi_nhanh_id: true }
    });

    let targetBranchId: number;
    if (userRole === 'ADMIN') {
      // Admin có thể xem bất kỳ chi nhánh nào (có thể nhận branch_id từ query)
      const { branch_id } = req.query;
      if (!branch_id) {
        return res.status(400).json({ success: false, message: "Thiếu branch_id" });
      }
      targetBranchId = parseInt(branch_id as string);
    } else {
      // Nhân viên: chỉ xem chi nhánh của mình
      if (!staff || !staff.chi_nhanh_id) {
        return res.status(403).json({ success: false, message: "Bạn không có quyền xem lịch chi nhánh" });
      }
      targetBranchId = staff.chi_nhanh_id;
    }

    const startDate = new Date(start_date as string);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(end_date as string);
    endDate.setHours(23, 59, 59, 999);

    const bookings = await prisma.lich_hen.findMany({
      where: {
        chi_nhanh_id: targetBranchId,
        ngay: { gte: startDate, lte: endDate },
        trang_thai: { notIn: ["CANCELLED"] }
      },
      select: {
        ngay: true,
        gio_bat_dau: true,
        trang_thai: true
      }
    });

    // Nhóm dữ liệu
    const slotMap = new Map();
    bookings.forEach(booking => {
      if (!booking.ngay || !booking.gio_bat_dau) return;
      const dateStr = format(booking.ngay, 'yyyy-MM-dd');
      const hour = booking.gio_bat_dau.substring(0, 2);
      const key = `${dateStr}_${hour}:00`;
      if (!slotMap.has(key)) {
        slotMap.set(key, { date: dateStr, time_slot: `${hour}:00`, bookedCount: 0 });
      }
      slotMap.get(key).bookedCount++;
    });

    const slots = Array.from(slotMap.values());
    res.json({ success: true, data: slots });
  } catch (error) {
    console.error("Get branch slots error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};
// LẤY DANH SÁCH LỊCH HẸN CỦA NHÂN VIÊN
// ============================================
export const getMyBookings = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    
    const staff = await prisma.nhanvien.findUnique({
      where: { account_id: userId }
    });
    
    if (!staff) {
      return res.status(404).json({ 
        success: false, 
        message: 'Không tìm thấy thông tin nhân viên' 
      });
    }
    
    const bookings = await prisma.lich_hen.findMany({
      where: { nhan_vien_id: staff.id },
      include: {
        khachhang: { select: { id: true, ho_ten: true, sdt: true } },
        dichvu: { select: { id: true, ten_dich_vu: true, gia: true, thoi_gian: true } },
        chinhanh: { select: { id: true, ten_chi_nhanh: true, dia_chi: true } }
      },
      orderBy: { ngay: 'asc' }
    });

    res.json({ success: true, data: bookings });
  } catch (error) {
    console.error('Get staff bookings error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// ============================================
// LẤY LỊCH HẸN HÔM NAY CỦA NHÂN VIÊN
// ============================================
export const getTodayBookings = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    
    const staff = await prisma.nhanvien.findUnique({
      where: { account_id: userId }
    });
    
    if (!staff) {
      return res.status(404).json({ 
        success: false, 
        message: 'Không tìm thấy nhân viên' 
      });
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const bookings = await prisma.lich_hen.findMany({
      where: {
        nhan_vien_id: staff.id,
        ngay: { gte: today, lt: tomorrow }
      },
      include: {
        khachhang: { select: { id: true, ho_ten: true, sdt: true } },
        dichvu: { select: { id: true, ten_dich_vu: true, gia: true } }
      },
      orderBy: { ngay: 'asc' }
    });
    
    res.json({ success: true, data: bookings });
  } catch (error) {
    console.error('Get today bookings error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};