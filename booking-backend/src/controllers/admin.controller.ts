import { Request, Response } from "express";
import prisma from "../utils/prisma";
import bcrypt from "bcrypt";
import ExcelJS from "exceljs";
// ==================== QUẢN LÝ DỊCH VỤ ====================

export const getAllServices = async (req: Request, res: Response) => {
  try {
    const services = await prisma.dichvu.findMany({
      include: { danhmuc: true },
      orderBy: { ten_dich_vu: "asc" },
    });
    res.json({ success: true, data: services });
  } catch (error) {
    console.error("Get all services error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const createService = async (req: Request, res: Response) => {
  try {
    const { danh_muc_id, ten_dich_vu, gia, thoi_gian, mo_ta } = req.body;
    if (!danh_muc_id || !ten_dich_vu || !gia || !thoi_gian) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Vui lòng nhập đầy đủ thông tin (danh mục, tên, giá, thời gian)",
        });
    }
    const category = await prisma.danhmuc.findUnique({
      where: { id: parseInt(danh_muc_id) },
    });
    if (!category)
      return res
        .status(400)
        .json({ success: false, message: "Danh mục không tồn tại" });
    const service = await prisma.dichvu.create({
      data: {
        danh_muc_id: parseInt(danh_muc_id),
        ten_dich_vu,
        gia: parseInt(gia),
        thoi_gian: parseInt(thoi_gian),
        mo_ta: mo_ta || null,
        trang_thai: "ACTIVE",
      },
      include: { danhmuc: { select: { id: true, ten_danh_muc: true } } },
    });
    res
      .status(201)
      .json({
        success: true,
        message: "Thêm dịch vụ thành công",
        data: service,
      });
  } catch (error) {
    console.error("Create service error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const updateService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { danh_muc_id, ten_dich_vu, gia, thoi_gian, mo_ta, trang_thai } =
      req.body;
    const serviceId = parseInt(id);
    if (isNaN(serviceId))
      return res
        .status(400)
        .json({ success: false, message: "Mã dịch vụ không hợp lệ" });
    const existingService = await prisma.dichvu.findUnique({
      where: { id: serviceId },
    });
    if (!existingService)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy dịch vụ" });
    if (danh_muc_id) {
      const category = await prisma.danhmuc.findUnique({
        where: { id: parseInt(danh_muc_id) },
      });
      if (!category)
        return res
          .status(400)
          .json({ success: false, message: "Danh mục không tồn tại" });
    }
    const service = await prisma.dichvu.update({
      where: { id: serviceId },
      data: {
        danh_muc_id: danh_muc_id ? parseInt(danh_muc_id) : undefined,
        ten_dich_vu: ten_dich_vu || undefined,
        gia: gia ? parseInt(gia) : undefined,
        thoi_gian: thoi_gian ? parseInt(thoi_gian) : undefined,
        mo_ta: mo_ta !== undefined ? mo_ta : undefined,
        trang_thai: trang_thai || undefined,
      },
      include: { danhmuc: { select: { id: true, ten_danh_muc: true } } },
    });
    res.json({
      success: true,
      message: "Cập nhật dịch vụ thành công",
      data: service,
    });
  } catch (error) {
    console.error("Update service error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const deleteService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const serviceId = parseInt(id);
    if (isNaN(serviceId))
      return res
        .status(400)
        .json({ success: false, message: "Mã dịch vụ không hợp lệ" });
    const existingService = await prisma.dichvu.findUnique({
      where: { id: serviceId },
    });
    if (!existingService)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy dịch vụ" });
    const bookings = await prisma.lich_hen.count({
      where: {
        dich_vu_id: serviceId,
        trang_thai: { notIn: ["CANCELLED", "COMPLETED"] },
      },
    });
    if (bookings > 0)
      return res
        .status(400)
        .json({
          success: false,
          message: "Không thể xóa dịch vụ đang có lịch hẹn",
        });
    await prisma.dichvu.update({
      where: { id: serviceId },
      data: { trang_thai: "INACTIVE" },
    });
    res.json({ success: true, message: "Xóa dịch vụ thành công" });
  } catch (error) {
    console.error("Delete service error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ==================== QUẢN LÝ DANH MỤC ====================

export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.danhmuc.findMany({
      where: { trang_thai: "ACTIVE" },
      include: { _count: { select: { dichvu: true } } },
      orderBy: { ten_danh_muc: "asc" },
    });
    res.json({ success: true, data: categories });
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { ten_danh_muc } = req.body;
    if (!ten_danh_muc)
      return res
        .status(400)
        .json({ success: false, message: "Tên danh mục không được để trống" });
    const category = await prisma.danhmuc.create({
      data: { ten_danh_muc, trang_thai: "ACTIVE" },
    });
    res
      .status(201)
      .json({
        success: true,
        message: "Thêm danh mục thành công",
        data: category,
      });
  } catch (error) {
    console.error("Create category error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const updateCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ten_danh_muc, trang_thai } = req.body;
    const category = await prisma.danhmuc.update({
      where: { id: parseInt(id) },
      data: {
        ten_danh_muc: ten_danh_muc || undefined,
        trang_thai: trang_thai || undefined,
      },
    });
    res.json({
      success: true,
      message: "Cập nhật danh mục thành công",
      data: category,
    });
  } catch (error) {
    console.error("Update category error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const categoryId = parseInt(id);
    const servicesCount = await prisma.dichvu.count({
      where: { danh_muc_id: categoryId, trang_thai: "ACTIVE" },
    });
    if (servicesCount > 0)
      return res
        .status(400)
        .json({
          success: false,
          message: "Không thể xóa danh mục đang có dịch vụ",
        });
    await prisma.danhmuc.delete({ where: { id: categoryId } });
    res.json({ success: true, message: "Xóa danh mục thành công" });
  } catch (error) {
    console.error("Delete category error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ==================== QUẢN LÝ CHI NHÁNH ====================

export const getAllBranches = async (req: Request, res: Response) => {
  try {
    const branches = await prisma.chinhanh.findMany({
      where: { trang_thai: "ACTIVE" },
      orderBy: { ten_chi_nhanh: "asc" },
    });
    res.json({ success: true, data: branches });
  } catch (error) {
    console.error("Get branches error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const createBranch = async (req: Request, res: Response) => {
  try {
    const { ten_chi_nhanh, dia_chi, sdt } = req.body;
    if (!ten_chi_nhanh || !dia_chi)
      return res
        .status(400)
        .json({
          success: false,
          message: "Tên chi nhánh và địa chỉ không được để trống",
        });
    const branch = await prisma.chinhanh.create({
      data: { ten_chi_nhanh, dia_chi, sdt: sdt || null, trang_thai: "ACTIVE" },
    });
    res
      .status(201)
      .json({
        success: true,
        message: "Thêm chi nhánh thành công",
        data: branch,
      });
  } catch (error) {
    console.error("Create branch error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const updateBranch = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ten_chi_nhanh, dia_chi, sdt, trang_thai } = req.body;
    const branchId = parseInt(id);
    if (isNaN(branchId))
      return res
        .status(400)
        .json({ success: false, message: "Mã chi nhánh không hợp lệ" });
    const branch = await prisma.chinhanh.update({
      where: { id: branchId },
      data: {
        ten_chi_nhanh: ten_chi_nhanh || undefined,
        dia_chi: dia_chi || undefined,
        sdt: sdt || undefined,
        trang_thai: trang_thai || undefined,
      },
    });
    res.json({
      success: true,
      message: "Cập nhật chi nhánh thành công",
      data: branch,
    });
  } catch (error) {
    console.error("Update branch error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const deleteBranch = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const branchId = parseInt(id);
    const staffCount = await prisma.nhanvien.count({
      where: { chi_nhanh_id: branchId, trang_thai: "ACTIVE" },
    });
    if (staffCount > 0)
      return res
        .status(400)
        .json({
          success: false,
          message: "Không thể xóa chi nhánh đang có nhân viên",
        });
    await prisma.chinhanh.delete({ where: { id: branchId } });
    res.json({ success: true, message: "Xóa chi nhánh thành công" });
  } catch (error) {
    console.error("Delete branch error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ==================== QUẢN LÝ NHÂN VIÊN ====================

export const getAllStaff = async (req: Request, res: Response) => {
  try {
    const staff = await prisma.nhanvien.findMany({
      include: {
        taikhoan: { select: { email: true, status: true } },
        chinhanh: true,
      },
      orderBy: { ho_ten: "asc" },
    });
    res.json({ success: true, data: staff });
  } catch (error) {
    console.error("Get staff error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const createStaff = async (req: Request, res: Response) => {
  try {
    const { email, password, ho_ten, sdt, chi_nhanh_id, chuc_vu } = req.body;
    if (!email || !password || !ho_ten || !chi_nhanh_id)
      return res
        .status(400)
        .json({ success: false, message: "Vui lòng nhập đầy đủ thông tin" });
    const existingUser = await prisma.taikhoan.findUnique({ where: { email } });
    if (existingUser)
      return res
        .status(400)
        .json({ success: false, message: "Email đã tồn tại" });
    if (password.length < 6)
      return res
        .status(400)
        .json({ success: false, message: "Mật khẩu phải có ít nhất 6 ký tự" });
    const hashedPassword = await bcrypt.hash(password, 10);
    const account = await prisma.taikhoan.create({
      data: {
        email,
        password_hash: hashedPassword,
        role_id: 2,
        status: "ACTIVE",
      },
    });
    const staff = await prisma.nhanvien.create({
      data: {
        account_id: account.id,
        ho_ten,
        sdt: sdt || null,
        chi_nhanh_id: parseInt(chi_nhanh_id),
        chuc_vu: chuc_vu || "Nhân viên",
        trang_thai: "ACTIVE",
      },
      include: { chinhanh: { select: { id: true, ten_chi_nhanh: true } } },
    });
    res
      .status(201)
      .json({
        success: true,
        message: "Thêm nhân viên thành công",
        data: staff,
      });
  } catch (error) {
    console.error("Create staff error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const updateStaff = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ho_ten, sdt, chi_nhanh_id, chuc_vu, trang_thai } = req.body;
    const staff = await prisma.nhanvien.update({
      where: { id: parseInt(id) },
      data: {
        ho_ten: ho_ten || undefined,
        sdt: sdt || undefined,
        chi_nhanh_id: chi_nhanh_id ? parseInt(chi_nhanh_id) : undefined,
        chuc_vu: chuc_vu || undefined,
        trang_thai: trang_thai || undefined,
      },
    });
    res.json({
      success: true,
      message: "Cập nhật nhân viên thành công",
      data: staff,
    });
  } catch (error) {
    console.error("Update staff error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const deleteStaff = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const staffId = parseInt(id);
    const activeBookings = await prisma.lich_hen.count({
      where: {
        nhan_vien_id: staffId,
        trang_thai: { in: ["PENDING", "CONFIRMED"] },
      },
    });
    if (activeBookings > 0)
      return res
        .status(400)
        .json({
          success: false,
          message: "Không thể xóa nhân viên đang có lịch hẹn",
        });
    await prisma.nhanvien.update({
      where: { id: staffId },
      data: { trang_thai: "INACTIVE" },
    });
    res.json({ success: true, message: "Xóa nhân viên thành công" });
  } catch (error) {
    console.error("Delete staff error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ==================== QUẢN LÝ KHÁCH HÀNG ====================

export const getAllCustomers = async (req: Request, res: Response) => {
  try {
    const customers = await prisma.khachhang.findMany({
      include: { taikhoan: { select: { email: true, status: true } } },
      orderBy: { created_at: "desc" },
    });
    res.json({ success: true, data: customers });
  } catch (error) {
    console.error("Get customers error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const { email, password, ho_ten, sdt } = req.body;
    if (!email || !password || !ho_ten)
      return res
        .status(400)
        .json({
          success: false,
          message: "Vui lòng nhập email, mật khẩu và họ tên",
        });
    const existing = await prisma.taikhoan.findUnique({ where: { email } });
    if (existing)
      return res
        .status(400)
        .json({ success: false, message: "Email đã tồn tại" });
    const hashedPassword = await bcrypt.hash(password, 10);
    const account = await prisma.taikhoan.create({
      data: {
        email,
        password_hash: hashedPassword,
        role_id: 3,
        status: "ACTIVE",
        provider: "LOCAL",
      },
    });
    await prisma.khachhang.create({
      data: { account_id: account.id, ho_ten, sdt: sdt || null },
    });
    res
      .status(201)
      .json({ success: true, message: "Thêm khách hàng thành công" });
  } catch (error) {
    console.error("Create customer error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const updateCustomer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ho_ten, sdt } = req.body;
    const customer = await prisma.khachhang.update({
      where: { id: parseInt(id) },
      data: { ho_ten: ho_ten || undefined, sdt: sdt || undefined },
    });
    res.json({ success: true, message: "Cập nhật thành công", data: customer });
  } catch (error) {
    console.error("Update customer error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const deleteCustomer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const customer = await prisma.khachhang.findUnique({
      where: { id: parseInt(id) },
      include: { taikhoan: true },
    });
    if (!customer)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy khách hàng" });
    await prisma.taikhoan.update({
      where: { id: customer.account_id! },
      data: { status: "INACTIVE" },
    });
    res.json({ success: true, message: "Đã vô hiệu hóa khách hàng" });
  } catch (error) {
    console.error("Delete customer error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const toggleCustomerStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const customer = await prisma.khachhang.findUnique({
      where: { id: parseInt(id) },
      include: { taikhoan: true },
    });
    if (!customer)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy khách hàng" });
    const newStatus =
      customer.taikhoan?.status === "ACTIVE" ? "BLOCKED" : "ACTIVE";
    await prisma.taikhoan.update({
      where: { id: customer.account_id! },
      data: { status: newStatus },
    });
    res.json({
      success: true,
      message: `Đã ${newStatus === "ACTIVE" ? "mở khóa" : "khóa"} tài khoản`,
    });
  } catch (error) {
    console.error("Toggle customer status error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const resetCustomerPoints = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const customer = await prisma.khachhang.findUnique({
      where: { id: parseInt(id) },
    });
    if (!customer)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy khách hàng" });
    await prisma.khachhang.update({
      where: { id: parseInt(id) },
      data: { diem_thuong: 0 },
    });
    res.json({ success: true, message: "Đã reset điểm thưởng về 0" });
  } catch (error) {
    console.error("Reset points error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ==================== QUẢN LÝ ĐẶT LỊCH ====================

export const getAllBookings = async (req: Request, res: Response) => {
  try {
    const bookings = await prisma.lich_hen.findMany({
      include: {
        khachhang: true,
        dichvu: true,
        chinhanh: true,
        nhanvien: true,
      },
      orderBy: { ngay: "desc" },
    });
    res.json({ success: true, data: bookings });
  } catch (error) {
    console.error("Get bookings error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const bookingId = parseInt(id);
    const booking = await prisma.lich_hen.update({
      where: { id: bookingId },
      data: { trang_thai: status },
    });
    res.json({
      success: true,
      message: "Cập nhật trạng thái thành công",
      data: booking,
    });
  } catch (error) {
    console.error("Update booking status error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const confirmBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const bookingId = parseInt(id);
    const booking = await prisma.lich_hen.findUnique({
      where: { id: bookingId },
      include: { hoadon: true },
    });
    if (!booking)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy lịch hẹn" });
    if (booking.hoadon?.trang_thai !== "PAID")
      return res
        .status(400)
        .json({
          success: false,
          message: "Lịch hẹn chưa được thanh toán, không thể xác nhận",
        });
    const updatedBooking = await prisma.lich_hen.update({
      where: { id: bookingId },
      data: { trang_thai: "CONFIRMED" },
    });
    res.json({
      success: true,
      message: "Đã xác nhận lịch hẹn thành công",
      data: updatedBooking,
    });
  } catch (error) {
    console.error("Confirm booking error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const reassignBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nhan_vien_id } = req.body;
    const bookingId = parseInt(id);
    if (!nhan_vien_id)
      return res
        .status(400)
        .json({ success: false, message: "Vui lòng chọn nhân viên" });
    const booking = await prisma.lich_hen.findUnique({
      where: { id: bookingId },
      include: { dichvu: true },
    });
    if (!booking)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy lịch hẹn" });
    const staffSkill = await prisma.nhanvien_dichvu.findFirst({
      where: {
        nhan_vien_id: parseInt(nhan_vien_id),
        dich_vu_id: booking.dich_vu_id!,
      },
    });
    if (!staffSkill)
      return res
        .status(400)
        .json({
          success: false,
          message: "Nhân viên này không có kỹ năng thực hiện dịch vụ",
        });
    const startDate = booking.ngay;
    const endDate = new Date(
      startDate!.getTime() + (booking.dichvu?.thoi_gian || 60) * 60000
    );
    const conflict = await prisma.lich_hen.findFirst({
      where: {
        nhan_vien_id: parseInt(nhan_vien_id),
        ngay: { gte: startDate!, lt: endDate },
        trang_thai: { notIn: ["CANCELLED"] },
        id: { not: bookingId },
      },
    });
    if (conflict)
      return res
        .status(400)
        .json({
          success: false,
          message: "Nhân viên này đã có lịch trùng trong khung giờ này",
        });
    const updatedBooking = await prisma.lich_hen.update({
      where: { id: bookingId },
      data: { nhan_vien_id: parseInt(nhan_vien_id) },
    });
    res.json({
      success: true,
      message: "Phân công lại nhân viên thành công",
      data: updatedBooking,
    });
  } catch (error) {
    console.error("Reassign booking error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ==================== QUẢN LÝ VOUCHER ====================

export const getAllVouchers = async (req: Request, res: Response) => {
  try {
    const vouchers = await prisma.voucher.findMany({
      orderBy: { created_at: "desc" },
    });
    res.json({ success: true, data: vouchers });
  } catch (error) {
    console.error("Get vouchers error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const createVoucher = async (req: Request, res: Response) => {
  try {
    const {
      ma_voucher,
      ten_voucher,
      loai_giam,
      gia_tri,
      giam_toi_da,
      don_hang_toi_thieu,
      so_luong,
      ngay_bat_dau,
      ngay_ket_thuc,
    } = req.body;
    if (
      !ma_voucher ||
      !ten_voucher ||
      !loai_giam ||
      !gia_tri ||
      !ngay_bat_dau ||
      !ngay_ket_thuc
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Thiếu thông tin bắt buộc" });
    }
    const existing = await prisma.voucher.findUnique({ where: { ma_voucher } });
    if (existing)
      return res
        .status(400)
        .json({ success: false, message: "Mã voucher đã tồn tại" });
    const voucher = await prisma.voucher.create({
      data: {
        ma_voucher,
        ten_voucher,
        loai_giam,
        gia_tri: parseInt(gia_tri),
        giam_toi_da: giam_toi_da ? parseInt(giam_toi_da) : null,
        don_hang_toi_thieu: don_hang_toi_thieu
          ? parseInt(don_hang_toi_thieu)
          : 0,
        so_luong: so_luong ? parseInt(so_luong) : 0,
        ngay_bat_dau: new Date(ngay_bat_dau),
        ngay_ket_thuc: new Date(ngay_ket_thuc),
        trang_thai: "ACTIVE",
      },
    });
    res
      .status(201)
      .json({
        success: true,
        message: "Thêm voucher thành công",
        data: voucher,
      });
  } catch (error) {
    console.error("Create voucher error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const updateVoucher = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      ma_voucher,
      ten_voucher,
      loai_giam,
      gia_tri,
      giam_toi_da,
      don_hang_toi_thieu,
      so_luong,
      ngay_bat_dau,
      ngay_ket_thuc,
      trang_thai,
    } = req.body;
    const voucher = await prisma.voucher.update({
      where: { id: parseInt(id) },
      data: {
        ma_voucher: ma_voucher || undefined,
        ten_voucher: ten_voucher || undefined,
        loai_giam: loai_giam || undefined,
        gia_tri: gia_tri ? parseInt(gia_tri) : undefined,
        giam_toi_da: giam_toi_da ? parseInt(giam_toi_da) : undefined,
        don_hang_toi_thieu: don_hang_toi_thieu
          ? parseInt(don_hang_toi_thieu)
          : undefined,
        so_luong: so_luong ? parseInt(so_luong) : undefined,
        ngay_bat_dau: ngay_bat_dau ? new Date(ngay_bat_dau) : undefined,
        ngay_ket_thuc: ngay_ket_thuc ? new Date(ngay_ket_thuc) : undefined,
        trang_thai: trang_thai || undefined,
      },
    });
    res.json({
      success: true,
      message: "Cập nhật voucher thành công",
      data: voucher,
    });
  } catch (error) {
    console.error("Update voucher error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const deleteVoucher = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.voucher.delete({ where: { id: parseInt(id) } });
    res.json({ success: true, message: "Xóa voucher thành công" });
  } catch (error) {
    console.error("Delete voucher error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ==================== QUẢN LÝ KỸ NĂNG NHÂN VIÊN ====================

export const getStaffSkills = async (req: Request, res: Response) => {
  try {
    const skills = await prisma.nhanvien_dichvu.findMany({
      include: {
        nhanvien: { select: { id: true, ho_ten: true } },
        dichvu: { select: { id: true, ten_dich_vu: true } },
      },
    });
    res.json({ success: true, data: skills });
  } catch (error) {
    console.error("Get staff skills error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const assignSkill = async (req: Request, res: Response) => {
  try {
    const { nhan_vien_id, dich_vu_id } = req.body;
    if (!nhan_vien_id || !dich_vu_id)
      return res
        .status(400)
        .json({ success: false, message: "Thiếu thông tin" });
    const skill = await prisma.nhanvien_dichvu.create({
      data: {
        nhan_vien_id: parseInt(nhan_vien_id),
        dich_vu_id: parseInt(dich_vu_id),
      },
    });
    res
      .status(201)
      .json({ success: true, message: "Thêm kỹ năng thành công", data: skill });
  } catch (error) {
    console.error("Assign skill error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const removeSkill = async (req: Request, res: Response) => {
  try {
    const { nhan_vien_id, dich_vu_id } = req.params;
    await prisma.nhanvien_dichvu.delete({
      where: {
        nhan_vien_id_dich_vu_id: {
          nhan_vien_id: parseInt(nhan_vien_id),
          dich_vu_id: parseInt(dich_vu_id),
        },
      },
    });
    res.json({ success: true, message: "Xóa kỹ năng thành công" });
  } catch (error) {
    console.error("Remove skill error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ==================== QUẢN LÝ DỊCH VỤ THEO CHI NHÁNH ====================

export const getBranchServices = async (req: Request, res: Response) => {
  try {
    const { branchId } = req.params;
    const services = await prisma.chinhanh_dichvu.findMany({
      where: { chi_nhanh_id: parseInt(branchId) },
      include: { dichvu: true },
    });
    res.json({ success: true, data: services });
  } catch (error) {
    console.error("Get branch services error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const assignServiceToBranch = async (req: Request, res: Response) => {
  try {
    const { branchId, serviceId } = req.params;
    const branchService = await prisma.chinhanh_dichvu.create({
      data: {
        chi_nhanh_id: parseInt(branchId),
        dich_vu_id: parseInt(serviceId),
      },
    });
    res
      .status(201)
      .json({
        success: true,
        message: "Thêm dịch vụ vào chi nhánh thành công",
        data: branchService,
      });
  } catch (error) {
    console.error("Assign service to branch error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const removeServiceFromBranch = async (req: Request, res: Response) => {
  try {
    const { branchId, serviceId } = req.params;
    await prisma.chinhanh_dichvu.delete({
      where: {
        chi_nhanh_id_dich_vu_id: {
          chi_nhanh_id: parseInt(branchId),
          dich_vu_id: parseInt(serviceId),
        },
      },
    });
    res.json({
      success: true,
      message: "Xóa dịch vụ khỏi chi nhánh thành công",
    });
  } catch (error) {
    console.error("Remove service from branch error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ==================== THỐNG KÊ & BÁO CÁO ====================

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);
    const [totalCustomers, totalStaff, totalServices, todayBookings] =
      await Promise.all([
        prisma.khachhang.count(),
        prisma.nhanvien.count(),
        prisma.dichvu.count({ where: { trang_thai: "ACTIVE" } }),
        prisma.lich_hen.count({
          where: {
            ngay: {
              gte: today,
              lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
            },
          },
        }),
      ]);
    const monthlyRevenue = await prisma.thanhtoan.aggregate({
      where: { paid_at: { gte: startOfMonth }, trang_thai: "SUCCESS" },
      _sum: { so_tien: true },
    });
    const yearlyRevenue = await prisma.thanhtoan.aggregate({
      where: { paid_at: { gte: startOfYear }, trang_thai: "SUCCESS" },
      _sum: { so_tien: true },
    });
    const topServicesRaw = await prisma.lich_hen.groupBy({
      by: ["dich_vu_id"],
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 5,
    });
    const topServices = await Promise.all(
      topServicesRaw
        .filter((item) => item.dich_vu_id !== null)
        .map(async (item) => {
          const service = await prisma.dichvu.findUnique({
            where: { id: item.dich_vu_id! },
            include: { danhmuc: true },
          });
          return { ...service, booking_count: item._count.id };
        })
    );
    res.json({
      success: true,
      data: {
        overview: {
          total_customers: totalCustomers,
          total_staff: totalStaff,
          total_services: totalServices,
          today_bookings: todayBookings,
        },
        revenue: {
          monthly: monthlyRevenue._sum?.so_tien || 0,
          yearly: yearlyRevenue._sum?.so_tien || 0,
        },
        top_services: topServices,
      },
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const getRevenueByMonth = async (req: Request, res: Response) => {
  try {
    const { year, month } = req.query;
    if (!year || !month)
      return res
        .status(400)
        .json({ success: false, message: "Vui lòng nhập năm và tháng" });
    const startDate = new Date(
      parseInt(year as string),
      parseInt(month as string) - 1,
      1
    );
    const endDate = new Date(
      parseInt(year as string),
      parseInt(month as string),
      0,
      23,
      59,
      59
    );
    const payments = await prisma.thanhtoan.findMany({
      where: {
        paid_at: { gte: startDate, lte: endDate },
        trang_thai: "SUCCESS",
      },
      include: {
        hoadon: {
          include: {
            lich_hen: {
              include: {
                dichvu: true,
                khachhang: { select: { ho_ten: true, sdt: true } },
              },
            },
          },
        },
      },
      orderBy: { paid_at: "desc" },
    });
    const totalRevenue = payments.reduce((sum, p) => sum + (p.so_tien || 0), 0);
    res.json({
      success: true,
      data: {
        payments,
        summary: {
          total: payments.length,
          total_revenue: totalRevenue,
          month: parseInt(month as string),
          year: parseInt(year as string),
        },
      },
    });
  } catch (error) {
    console.error("Get monthly revenue error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ==================== CẬP NHẬT TRẠNG THÁI THANH TOÁN (ADMIN) ====================

export const updatePaymentStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { trang_thai } = req.body;
    const payment = await prisma.thanhtoan.update({
      where: { id: parseInt(id) },
      data: { trang_thai },
    });
    res.json({
      success: true,
      message: "Cập nhật trạng thái thanh toán thành công",
      data: payment,
    });
  } catch (error) {
    console.error("Update payment status error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};
export const exportBookingsToExcel = async (req: Request, res: Response) => {
  try {
    const bookings = await prisma.lich_hen.findMany({
      where: {
        hoadon: {
          thanhtoan: {
            trang_thai: "SUCCESS",
          },
        },
      },
      include: {
        khachhang: true,
        dichvu: true,
        chinhanh: true,
        nhanvien: true,
        hoadon: { include: { thanhtoan: true } },
      },
      orderBy: { ngay: "desc" },
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Danh sách lịch hẹn");

    worksheet.columns = [
      { header: "Mã lịch hẹn", key: "ma", width: 20 },
      { header: "Khách hàng", key: "customer", width: 25 },
      { header: "Dịch vụ", key: "service", width: 30 },
      { header: "Chi nhánh", key: "branch", width: 20 },
      { header: "Nhân viên", key: "staff", width: 20 },
      { header: "Ngày", key: "date", width: 15 },
      { header: "Giờ", key: "time", width: 15 },
      { header: "Trạng thái", key: "status", width: 15 },
      { header: "Tổng tiền", key: "total", width: 15 },
      { header: "Đã thanh toán", key: "paid", width: 15 },
    ];

    const getStatusText = (status: string) => {
      switch (status) {
        case "PENDING":
          return "Chờ xác nhận";
        case "CONFIRMED":
          return "Đã xác nhận";
        case "COMPLETED":
          return "Hoàn thành";
        case "CANCELLED":
          return "Đã hủy";
        default:
          return status;
      }
    };

    bookings.forEach((b) => {
      worksheet.addRow({
        ma: b.ma_lich_hen,
        customer: b.khachhang?.ho_ten || "",
        service: b.dichvu?.ten_dich_vu || "",
        branch: b.chinhanh?.ten_chi_nhanh || "",
        staff: b.nhanvien?.ho_ten || "",
        date: b.ngay
          ? new Date(b.ngay).toLocaleDateString("vi-VN")
          : "Không có ngày",
        time: `${b.gio_bat_dau || ""} - ${b.gio_ket_thuc || ""}`,
        status: getStatusText(b.trang_thai || ""),
        total: b.hoadon?.tong_tien || 0,
        paid: b.hoadon?.trang_thai === "PAID" ? "Đã thanh toán" : "Chưa",
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", "attachment; filename=bookings.xlsx");
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Export error:", error);
    res.status(500).json({ success: false, message: "Lỗi xuất file Excel" });
  }
};
