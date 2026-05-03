import { Request, Response } from "express";
import prisma from "../utils/prisma";

// ============================================
// 1. TẠO LỊCH HỆN MỚI (CÓ TRANSACTION + AUTO-ASSIGN STAFF + THANH TOÁN)
// ============================================
export const createBooking = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const {
      dich_vu_id,
      chi_nhanh_id,
      nhan_vien_id,
      ngay,
      gio_bat_dau,
      ghi_chu,
      voucher_code,
      payment_method,
      group_id,
    } = req.body;

    console.log("=== CREATE BOOKING ===");
    console.log("userId:", userId);
    console.log("dich_vu_id:", dich_vu_id);
    console.log("nhan_vien_id từ client:", nhan_vien_id);
    console.log("gio_bat_dau:", gio_bat_dau);
    console.log("payment_method:", payment_method);

    // VALIDATION 1: Đăng nhập
    if (!userId) {
      return res.status(401).json({ success: false, message: "Vui lòng đăng nhập" });
    }

    // VALIDATION 2: Ngày không quá khứ
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(ngay);
    if (selectedDate < today) {
      return res.status(400).json({ success: false, message: "Không thể đặt lịch trong quá khứ" });
    }
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 14);
    if (selectedDate > maxDate) {
      return res.status(400).json({ success: false, message: "Chỉ có thể đặt lịch trước tối đa 14 ngày" });
    }

    // Lấy thông tin khách hàng
    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId },
    });
    if (!customer) {
      return res.status(404).json({ success: false, message: "Không tìm thấy thông tin khách hàng" });
    }

    // Lấy thông tin dịch vụ
    const service = await prisma.dichvu.findUnique({
      where: { id: dich_vu_id },
    });
    if (!service) {
      return res.status(404).json({ success: false, message: "Không tìm thấy dịch vụ" });
    }

    // Tính thời gian bắt đầu – kết thúc
    const [hours, minutes] = gio_bat_dau.split(":").map(Number);
    const startDate = new Date(ngay);
    startDate.setHours(hours, minutes, 0, 0);
    const endDate = new Date(startDate.getTime() + (service.thoi_gian || 60) * 60000);
    const gio_ket_thuc = endDate.toTimeString().slice(0, 5);

    // VALIDATION 3: Khung giờ đã qua?
    const now = new Date();
    if (startDate < now) {
      return res.status(400).json({
        success: false,
        message: "Khung giờ này đã qua, vui lòng chọn giờ khác.",
      });
    }

    // VALIDATION 4: Giờ làm việc 8:00 – 20:00
    const startHour = startDate.getHours();
    const endHour = endDate.getHours();
    if (startHour < 8 || startHour >= 20) {
      return res.status(400).json({ success: false, message: "Thời gian làm việc từ 8:00 đến 20:00. Vui lòng chọn khung giờ khác." });
    }
    if (endHour >= 20 || (endHour === 20 && endDate.getMinutes() > 0)) {
      return res.status(400).json({ success: false, message: `Dịch vụ cần ${service.thoi_gian} phút, không thể kết thúc sau 20:00` });
    }

    // AI: tự động phân công nhân viên
    let finalNhanVienId = nhan_vien_id;
    if (!finalNhanVienId) {
      console.log("🤖 AI: Đang tìm nhân viên rảnh để phân công...");
      const availableStaff = await prisma.nhanvien.findFirst({
        where: {
          chi_nhanh_id: chi_nhanh_id,
          trang_thai: "ACTIVE",
          nhanvien_dichvu: { some: { dich_vu_id: dich_vu_id } },
          lich_hen: {
            none: {
              ngay: { gte: startDate, lt: endDate },
              trang_thai: { notIn: ["CANCELLED"] },
            },
          },
        },
      });
      if (availableStaff) {
        finalNhanVienId = availableStaff.id;
        console.log(`✅ AI đã phân công nhân viên: ${availableStaff.ho_ten} (ID: ${availableStaff.id})`);
      } else {
        console.log("⚠️ Không tìm thấy nhân viên rảnh!");
      }
    }

    if (!finalNhanVienId) {
      return res.status(400).json({
        success: false,
        message: "Không có nhân viên nào rảnh trong khung giờ này. Vui lòng chọn giờ khác.",
      });
    }

    // Kiểm tra kỹ năng nhân viên
    const staffSkill = await prisma.nhanvien_dichvu.findFirst({
      where: { nhan_vien_id: finalNhanVienId, dich_vu_id: dich_vu_id },
    });
    if (!staffSkill) {
      return res.status(400).json({ success: false, message: "Nhân viên này không có kỹ năng thực hiện dịch vụ" });
    }

    // TRANSACTION
    const result = await prisma.$transaction(async (tx) => {
      // Kiểm tra lần cuối trùng lịch
      const conflictCheck = await tx.lich_hen.findFirst({
        where: {
          nhan_vien_id: finalNhanVienId,
          ngay: { gte: startDate, lt: endDate },
          trang_thai: { notIn: ["CANCELLED"] },
        },
      });
      if (conflictCheck) {
        throw new Error("Rất tiếc, khung giờ này vừa có người đặt! Vui lòng chọn lại.");
      }

      const ma_lich_hen = `LH${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const booking = await tx.lich_hen.create({
        data: {
          ma_lich_hen,
          khach_hang_id: customer.id,
          dich_vu_id,
          chi_nhanh_id,
          nhan_vien_id: finalNhanVienId,
          ngay: startDate,
          gio_bat_dau: gio_bat_dau,
          gio_ket_thuc: gio_ket_thuc,
          trang_thai: "PENDING",
          ghi_chu: ghi_chu || null,
          group_id: group_id || null,
        },
      });

      // Xử lý voucher
      let voucherDiscount = 0;
      let voucherId = null;
      if (voucher_code) {
        const voucher = await tx.voucher.findFirst({
          where: {
            ma_voucher: voucher_code,
            trang_thai: "ACTIVE",
            ngay_bat_dau: { lte: new Date() },
            ngay_ket_thuc: { gte: new Date() },
          },
          include: { voucher_dichvu: true },
        });
        if (voucher) {
          const isAppliedToService = voucher.voucher_dichvu.length === 0 ||
            voucher.voucher_dichvu.some((vd) => vd.dich_vu_id === dich_vu_id);
          if (!isAppliedToService) throw new Error("Mã giảm giá không áp dụng cho dịch vụ này");
          const soLuong = voucher.so_luong ?? 0;
          const daSuDung = voucher.da_su_dung ?? 0;
          if (soLuong === 0 || daSuDung < soLuong) {
            if (voucher.loai_giam === "PERCENT") {
              voucherDiscount = Math.floor(((service.gia || 0) * (voucher.gia_tri || 0)) / 100);
              const giamToiDa = voucher.giam_toi_da ?? 0;
              if (giamToiDa > 0 && voucherDiscount > giamToiDa) voucherDiscount = giamToiDa;
            } else {
              voucherDiscount = voucher.gia_tri || 0;
            }
            voucherId = voucher.id;
            await tx.voucher.update({ where: { id: voucher.id }, data: { da_su_dung: { increment: 1 } } });
          }
        }
      }

      const thanh_tien = (service.gia || 0) - voucherDiscount;
      const invoice = await tx.hoadon.create({
        data: {
          lich_hen_id: booking.id,
          voucher_id: voucherId,
          tong_tien: service.gia || 0,
          giam_gia: voucherDiscount,
          diem_su_dung: 0,
          tien_giam_tu_diem: 0,
          thanh_tien: thanh_tien,
          trang_thai: "PENDING",
        },
      });

      let payment = null;
      let paymentUrl = null;
      if (payment_method === "CASH") {
        payment = await tx.thanhtoan.create({
          data: {
            hoa_don_id: invoice.id,
            so_tien: thanh_tien,
            phuong_thuc: "CASH",
            trang_thai: "PENDING",
            paid_at: new Date(),
          },
        });
        // await tx.hoadon.update({ where: { id: invoice.id }, data: { trang_thai: "PAID" } });
        // await tx.lich_hen.update({ where: { id: booking.id }, data: { trang_thai: "CONFIRMED" } });
      } else if (payment_method === "MOMO" || payment_method === "VNPAY") {
        payment = await tx.thanhtoan.create({
          data: {
            hoa_don_id: invoice.id,
            so_tien: thanh_tien,
            phuong_thuc: payment_method,
            trang_thai: "PENDING",
            paid_at: null,
          },
        });
        paymentUrl = `/${payment_method.toLowerCase()}/payment?amount=${thanh_tien}&booking_id=${booking.id}`;
      }

      return { booking, invoice, payment, paymentUrl };
    });

    console.log(`✅ Booking created - ID: ${result.booking.id}, Nhân viên ID: ${result.booking.nhan_vien_id}`);
    res.status(201).json({
      success: true,
      message: payment_method === "CASH"
        ? "Đặt lịch thành công! Vui lòng thanh toán tại quầy."
        : "Đặt lịch thành công! Vui lòng hoàn tất thanh toán.",
      data: {
        booking: result.booking,
        invoice: result.invoice,
        payment: result.payment,
        paymentUrl: result.paymentUrl,
      },
    });
  } catch (error: any) {
    console.error("Create booking error:", error);
    if (error.message.includes("vừa có người đặt") || error.message === "Nhân viên đã có lịch trùng trong khung giờ này") {
      return res.status(409).json({ success: false, message: error.message, conflict: true });
    }
    res.status(500).json({ success: false, message: error.message || "Lỗi server khi đặt lịch" });
  }
};

// ============================================
// 2. HỦY LỊCH HẸN + HOÀN TIỀN (NẾU ĐÃ THANH TOÁN ONLINE)
// ============================================
export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const bookingId = parseInt(id);
    const booking = await prisma.lich_hen.findUnique({
      where: { id: bookingId },
      include: {
        khachhang: true,
        hoadon: {
          include: { thanhtoan: true, voucher: true }
        },
         danhgia: true,
      },
     
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: "Không tìm thấy lịch hẹn" });
    }

    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId },
    });
    if (booking.khach_hang_id !== customer?.id) {
      return res.status(403).json({ success: false, message: "Không có quyền hủy lịch hẹn này" });
    }

    if (booking.trang_thai !== "PENDING" && booking.trang_thai !== "CONFIRMED") {
      return res.status(400).json({
        success: false,
        message: "Không thể hủy lịch hẹn này vì đã hoàn thành hoặc đã hủy trước đó",
      });
    }

    // Xử lý hoàn tiền nếu có thanh toán online thành công
    const payment = booking.hoadon?.thanhtoan;
    let refundMessage = "";
    if (payment && payment.trang_thai === "SUCCESS" && (payment.phuong_thuc === "MOMO" || payment.phuong_thuc === "VNPAY")) {
      await prisma.thanhtoan.update({
        where: { id: payment.id },
        data: { trang_thai: "REFUNDED" },
      });
      refundMessage = " Số tiền đã được hoàn lại qua kênh thanh toán ban đầu.";
    }

    const updatedBooking = await prisma.lich_hen.update({
      where: { id: bookingId },
      data: { trang_thai: "CANCELLED" },
    });

    await prisma.hoadon.updateMany({
      where: { lich_hen_id: bookingId },
      data: { trang_thai: "CANCELLED" },
    });

    res.json({
      success: true,
      message: `Hủy lịch hẹn thành công.${refundMessage}`,
      data: updatedBooking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// 3. CẬP NHẬT TRẠNG THÁI LỊCH HẸN + TÍCH ĐIỂM
// ✅ ĐÃ THÊM KIỂM TRA QUYỀN
// ============================================
export const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { trang_thai } = req.body;
    const bookingId = parseInt(id);
    const userId = (req as any).user?.id;
    const userRole = (req as any).user?.role;
    const staffId = (req as any).user?.nhanvien_id;

    // ✅ THÊM: Kiểm tra quyền
    if (!userId) {
      return res.status(401).json({ success: false, message: "Vui lòng đăng nhập" });
    }

    const booking = await prisma.lich_hen.findUnique({
      where: { id: bookingId },
      include: { dichvu: true, khachhang: true, nhanvien: true },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: "Không tìm thấy lịch hẹn" });
    }

    // ✅ THÊM: Chỉ Admin hoặc nhân viên được phân công mới được cập nhật
    const isAdmin = userRole === 'ADMIN';
    const isAssignedStaff = booking.nhan_vien_id === staffId;

    if (!isAdmin && !isAssignedStaff) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền cập nhật trạng thái lịch hẹn này"
      });
    }

    let diem_tich_luy = 0;

    if (trang_thai === "COMPLETED" && booking.trang_thai !== "COMPLETED") {
      const customerPoints = Math.floor((booking.dichvu?.gia || 0) / 10000) * 10;
      const finalPoints = Math.min(500, Math.max(10, customerPoints));

      await prisma.khachhang.update({
        where: { id: booking.khach_hang_id! },
        data: { diem_thuong: { increment: finalPoints } },
      });

      await prisma.diem_thuong_log.create({
        data: {
          khach_hang_id: booking.khach_hang_id!,
          loai: "CONG",
          so_diem: finalPoints,
          mo_ta: `Tích điểm từ dịch vụ ${booking.dichvu?.ten_dich_vu}`,
        },
      });

      try {
        await prisma.hoadon.updateMany({
          where: { lich_hen_id: bookingId },
          data: { trang_thai: "PAID" },
        });
      } catch (error) {
        console.log("⚠️ Không thể cập nhật hóa đơn");
      }
    }

    const updatedBooking = await prisma.lich_hen.update({
      where: { id: bookingId },
      data: { trang_thai },
    });

    res.json({
      success: true,
      message: "Cập nhật trạng thái thành công",
      data: { ...updatedBooking, diem_tich_luy },
    });
  } catch (error) {
    console.error("Update booking status error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// 4. LẤY KHUNG GIỜ TRỐNG (HIỂN THỊ CẢ SLOT HẾT)
// ============================================
export const getAvailableTimes = async (req: Request, res: Response) => {
  try {
    const { dich_vu_id, chi_nhanh_id, ngay } = req.query;

    if (!dich_vu_id || !chi_nhanh_id || !ngay) {
      return res.status(400).json({ success: false, message: "Thiếu thông tin" });
    }

    const serviceId = parseInt(dich_vu_id as string);
    const branchId = parseInt(chi_nhanh_id as string);
    const targetDate = new Date(ngay as string);

    const service = await prisma.dichvu.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      return res.status(404).json({ success: false, message: "Không tìm thấy dịch vụ" });
    }

    const duration = service.thoi_gian || 60;

    const staffList = await prisma.nhanvien.findMany({
      where: {
        chi_nhanh_id: branchId,
        trang_thai: "ACTIVE",
        nhanvien_dichvu: {
          some: { dich_vu_id: serviceId },
        },
      },
      select: { id: true, ho_ten: true },
    });

    if (staffList.length === 0) {
      return res.json({ 
        success: true, 
        data: [], 
        slots: [],
        message: "Chi nhánh này chưa có nhân viên phù hợp với dịch vụ" 
      });
    }

    const staffIds = staffList.map((s) => s.id);

    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const existingBookings = await prisma.lich_hen.findMany({
      where: {
        nhan_vien_id: { in: staffIds },
        ngay: { gte: startOfDay, lte: endOfDay },
        trang_thai: { notIn: ["CANCELLED"] },
      },
      select: {
        ngay: true,
        nhan_vien_id: true,
      },
    });

    const allTimeSlots: string[] = [];
    for (let hour = 8; hour < 20; hour++) {
      for (let minute of [0, 30]) {
        if (hour === 19 && minute > 0) continue;
        allTimeSlots.push(`${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`);
      }
    }

    const timeToMinutes = (time: string): number => {
      const [h, m] = time.split(":").map(Number);
      return h * 60 + m;
    };

    const slots = allTimeSlots.map((slot) => {
      const slotStart = timeToMinutes(slot);
      const slotEnd = slotStart + duration;

      let availableStaffCount = 0;
      let availableStaffList: any[] = [];
      let busyStaffList: any[] = [];

      for (const staff of staffList) {
        const staffBookings = existingBookings.filter((b) => b.nhan_vien_id === staff.id);
        const isBusy = staffBookings.some((booking) => {
          if (!booking.ngay) return false;
          const bookingStart = booking.ngay.getHours() * 60 + booking.ngay.getMinutes();
          const bookingEnd = bookingStart + duration;
          return slotStart < bookingEnd && slotEnd > bookingStart;
        });

        if (isBusy) {
          busyStaffList.push(staff);
        } else {
          availableStaffCount++;
          availableStaffList.push(staff);
        }
      }

      return {
        time: slot,
        available: availableStaffCount > 0,
        availableStaffCount,
        totalStaffCount: staffList.length,
        busyStaffCount: busyStaffList.length,
        isFullyBooked: availableStaffCount === 0,
        isPeak: ["09:00", "09:30", "10:00", "10:30", "17:00", "17:30", "18:00", "18:30"].includes(slot),
      };
    });

    const bestSlot = slots.find((s) => !s.isPeak && s.availableStaffCount >= 2) || slots.find((s) => s.available);

    res.json({
      success: true,
      data: slots.filter((s) => s.available).map((s) => s.time),
      slots: slots,
      smartSuggestion: bestSlot
        ? {
            suggestion: bestSlot.time,
            message: bestSlot.isFullyBooked
              ? `⚠️ Khung giờ ${bestSlot.time} đã hết slot`
              : `✨ Gợi ý: Khung giờ ${bestSlot.time} có ${bestSlot.availableStaffCount} nhân viên rảnh, rất lý tưởng!`,
          }
        : null,
    });
  } catch (error) {
    console.error("Get available times error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// 5. KIỂM TRA TRÙNG LỊCH
// ============================================
export const checkConflict = async (req: Request, res: Response) => {
  try {
    const { nhan_vien_id, ngay, gio_bat_dau, gio_ket_thuc, exclude_booking_id } = req.body;

    if (!nhan_vien_id || !ngay || !gio_bat_dau) {
      return res.status(400).json({
        success: false,
        message: "Thiếu tham số: nhan_vien_id, ngay, gio_bat_dau",
      });
    }

    const [hours, minutes] = gio_bat_dau.split(":").map(Number);
    const startDateTime = new Date(ngay);
    startDateTime.setHours(hours, minutes, 0, 0);

    const endDateTime = gio_ket_thuc
      ? (() => {
          const [endHours, endMinutes] = gio_ket_thuc.split(":").map(Number);
          const end = new Date(ngay);
          end.setHours(endHours, endMinutes, 0, 0);
          return end;
        })()
      : new Date(startDateTime.getTime() + 60 * 60000);

    const startOfDay = new Date(ngay);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(ngay);
    endOfDay.setHours(23, 59, 59, 999);

    const conflictBookings = await prisma.lich_hen.findMany({
      where: {
        nhan_vien_id: nhan_vien_id,
        ngay: { gte: startOfDay, lte: endOfDay },
        trang_thai: { notIn: ["CANCELLED"] },
        ...(exclude_booking_id && { id: { not: exclude_booking_id } }),
        AND: [{ ngay: { lt: endDateTime } }, { ngay: { gt: startDateTime } }],
      },
    });

    res.json({
      success: true,
      available: conflictBookings.length === 0,
      conflicts: conflictBookings,
    });
  } catch (error) {
    console.error("Check conflict error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// 6. LẤY LỊCH HẸN CỦA TÔI
// ✅ ĐÃ THÊM PHÂN TRANG
// ============================================
export const getMyBookings = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { status, page, limit } = req.query;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId },
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khách hàng" });
    }

    // ✅ THÊM: Phân trang
    const currentPage = parseInt(page as string) || 1;
    const pageSize = parseInt(limit as string) || 10;
    const skip = (currentPage - 1) * pageSize;

    let whereClause: any = { khach_hang_id: customer.id };
    if (status) {
      whereClause.trang_thai = status;
    }

    const [bookings, total] = await Promise.all([
      prisma.lich_hen.findMany({
        where: whereClause,
        include: {
          dichvu: true,
          chinhanh: true,
          nhanvien: true,
          danhgia: true,
          hoadon: {
            include: { thanhtoan: true },
          },
        },
        orderBy: { ngay: "desc" },
        skip,
        take: pageSize,
      }),
      prisma.lich_hen.count({ where: whereClause }),
    ]);

    res.json({
      success: true,
      data: bookings,
      pagination: {
        currentPage,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Get my bookings error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// 7. LẤY CHI TIẾT LỊCH HẸN
// ============================================
export const getBookingById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const bookingId = parseInt(id);

    const booking = await prisma.lich_hen.findUnique({
      where: { id: bookingId },
      include: {
        khachhang: true,
        dichvu: true,
        chinhanh: true,
        nhanvien: true,
        hoadon: {
          include: { thanhtoan: true },
        },
        danhgia: true,
      },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: "Không tìm thấy lịch hẹn" });
    }

    const account = await prisma.taikhoan.findUnique({
      where: { id: userId },
      include: { vaitro: true, nhanvien: true }
    });

    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId }
    });

    const isAdmin = account?.vaitro?.role_name === 'ADMIN';
    const isAssignedStaff = booking.nhan_vien_id === account?.nhanvien?.id;
    const isCustomer = booking.khach_hang_id === customer?.id;

    if (!isAdmin && !isAssignedStaff && !isCustomer) {
      return res.status(403).json({ 
        success: false, 
        message: "Không có quyền xem lịch hẹn này" 
      });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error("Get booking error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// 8. CHECK-IN KHÁCH HÀNG (NHÂN VIÊN)
// ============================================
export const checkIn = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?.id;
    const staffId = (req as any).user?.nhanvien_id;
    const userRole = (req as any).user?.role;
    const bookingId = parseInt(id);

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const booking = await prisma.lich_hen.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: "Không tìm thấy lịch hẹn" });
    }

    const isAdmin = userRole === 'ADMIN';
    const isAssignedStaff = booking.nhan_vien_id === staffId;

    if (!isAdmin && !isAssignedStaff) {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền check-in lịch hẹn này"
      });
    }

    if (booking.trang_thai !== "CONFIRMED") {
      return res.status(400).json({
        success: false,
        message: "Chỉ có thể check-in lịch đã xác nhận thanh toán",
      });
    }

    const updatedBooking = await prisma.lich_hen.update({
      where: { id: bookingId },
      data: { trang_thai: "IN_PROGRESS" },
    });

    res.json({
      success: true,
      message: "Đã xác nhận khách đến, bắt đầu thực hiện dịch vụ",
      data: updatedBooking,
    });
  } catch (error) {
    console.error("Check-in error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// 9. TÍNH GIÁ SAU KHI ÁP DỤNG VOUCHER (PREVIEW)
// ✅ ĐÃ THÊM KIỂM TRA SỐ LƯỢNG VOUCHER
// ============================================
export const calculatePrice = async (req: Request, res: Response) => {
  try {
    const { dich_vu_id, voucher_code, diem_su_dung } = req.body;

    const service = await prisma.dichvu.findUnique({
      where: { id: dich_vu_id },
    });

    if (!service) {
      return res.status(404).json({ success: false, message: "Không tìm thấy dịch vụ" });
    }

    let finalPrice = service.gia || 0;
    let voucherDiscount = 0;
    let voucherValid = true;
    let voucherMessage = "";

    if (voucher_code) {
      const voucher = await prisma.voucher.findFirst({
        where: {
          ma_voucher: voucher_code,
          trang_thai: "ACTIVE",
          ngay_bat_dau: { lte: new Date() },
          ngay_ket_thuc: { gte: new Date() },
        },
        include: { voucher_dichvu: true },
      });

      if (!voucher) {
        voucherValid = false;
        voucherMessage = "Mã giảm giá không tồn tại hoặc đã hết hạn";
      } else {
        // ✅ THÊM: Kiểm tra số lượng voucher
        const soLuong = voucher.so_luong ?? 0;
        const daSuDung = voucher.da_su_dung ?? 0;
        if (soLuong > 0 && daSuDung >= soLuong) {
          voucherValid = false;
          voucherMessage = "Mã giảm giá đã hết lượt sử dụng";
        } else {
          const isAppliedToService =
            voucher.voucher_dichvu.length === 0 ||
            voucher.voucher_dichvu.some((vd) => vd.dich_vu_id === dich_vu_id);

          if (!isAppliedToService) {
            voucherValid = false;
            voucherMessage = "Mã giảm giá không áp dụng cho dịch vụ này";
          } else {
            if (voucher.loai_giam === "PERCENT") {
              voucherDiscount = Math.floor((finalPrice * (voucher.gia_tri || 0)) / 100);
              const giamToiDa = voucher.giam_toi_da ?? 0;
              if (giamToiDa > 0 && voucherDiscount > giamToiDa) {
                voucherDiscount = giamToiDa;
              }
            } else {
              voucherDiscount = voucher.gia_tri || 0;
            }
            finalPrice = finalPrice - voucherDiscount;
          }
        }
      }
    }

    let diemGiamGia = 0;
    if (diem_su_dung && diem_su_dung > 0) {
      diemGiamGia = Math.floor(diem_su_dung / 10) * 1000;
      if (diemGiamGia > finalPrice) {
        diemGiamGia = finalPrice;
      }
      finalPrice = finalPrice - diemGiamGia;
    }

    res.json({
      success: true,
      data: {
        originalPrice: service.gia,
        voucherDiscount,
        diemGiamGia,
        finalPrice: Math.max(0, finalPrice),
        voucherApplied: !!(voucher_code && voucherValid),
        voucherValid,
        voucherMessage,
      },
    });
  } catch (error) {
    console.error("Calculate price error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};
