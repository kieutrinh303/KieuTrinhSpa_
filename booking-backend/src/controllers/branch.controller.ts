// src/controllers/branch.controller.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getAllBranches = async (req: Request, res: Response) => {
  try {
    const branches = await prisma.chinhanh.findMany({
      where: { trang_thai: 'ACTIVE' },
      include: {
        _count: {
          select: { nhanvien: true }
        }
      }
    });

    res.json({ success: true, data: branches });
  } catch (error) {
    console.error('Get branches error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

export const getBranchById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const branch = await prisma.chinhanh.findUnique({
      where: { id: parseInt(id) },
      include: {
        nhanvien: {
          where: { trang_thai: 'ACTIVE' }
        },
        chinhanh_dichvu: {
          include: { 
            dichvu: true 
          }
        } 
      }
    });

    if (!branch) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy chi nhánh' });
    }

    res.json({ success: true, data: branch });
  } catch (error) {
    console.error('Get branch error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// ============================================
// 1. LẤY NHÂN VIÊN THEO CHI NHÁNH (CŨ)
// ============================================
export const getAvailableStaff = async (req: Request, res: Response) => {
  try {
    const { branch_id, service_id, date } = req.query;

    if (!branch_id) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin chi nhánh' });
    }

    const whereClause: any = {
      chi_nhanh_id: parseInt(branch_id as string),
      trang_thai: 'ACTIVE'
    };
    if (service_id) {
      whereClause.nhanvien_dichvu = { some: { dich_vu_id: parseInt(service_id as string) } };
    }

    const staff = await prisma.nhanvien.findMany({
      where: whereClause,
      select: { id: true, ho_ten: true, chuc_vu: true, sdt: true, mo_ta: true, taikhoan: { select: { email: true, avatar_url: true } } }
    });

    if (date) {
      const targetDate = new Date(date as string);
      const startOfDay = new Date(targetDate); startOfDay.setHours(0,0,0,0);
      const endOfDay = new Date(targetDate); endOfDay.setHours(23,59,59,999);
      const bookingsInDay = await prisma.lich_hen.findMany({
        where: {
          nhan_vien_id: { in: staff.map(s => s.id) },
          ngay: { gte: startOfDay, lte: endOfDay },
          trang_thai: { notIn: ['CANCELLED'] }
        },
        select: { nhan_vien_id: true }
      });
      const busyStaffIds = new Set(bookingsInDay.map(b => b.nhan_vien_id));
      const availableStaff = staff.filter(s => !busyStaffIds.has(s.id));
      return res.json({ success: true, data: availableStaff });
    }

    res.json({ success: true, data: staff });
  } catch (error) {
    console.error('Get available staff error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// ============================================
// 2. LẤY NHÂN VIÊN RẢNH THEO NGÀY (QUAN TRỌNG CHO ĐẶT LỊCH)
// ============================================
export const getAvailableStaffByDate = async (req: Request, res: Response) => {
  try {
    const { branch_id, service_id, date } = req.query;

    console.log('=== GET AVAILABLE STAFF BY DATE ===');
    console.log('branch_id:', branch_id);
    console.log('service_id:', service_id);
    console.log('date:', date);

    if (!branch_id || !service_id || !date) {
      return res.status(400).json({ 
        success: false, 
        message: 'Thiếu thông tin: branch_id, service_id, date' 
      });
    }

    const branchId = parseInt(branch_id as string);
    const serviceId = parseInt(service_id as string);
    const targetDate = new Date(date as string);
    
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Lấy nhân viên có thể làm dịch vụ này tại chi nhánh
    const staffList = await prisma.nhanvien.findMany({
      where: {
        chi_nhanh_id: branchId,
        trang_thai: 'ACTIVE',
        nhanvien_dichvu: {
          some: { dich_vu_id: serviceId }
        }
      },
      select: {
        id: true,
        ho_ten: true,
        chuc_vu: true,
        sdt: true,
        mo_ta: true,
        taikhoan: {
          select: { email: true, avatar_url: true }
        }
      }
    });

    if (staffList.length === 0) {
      return res.json({ success: true, data: [] });
    }

    // Lấy tất cả lịch hẹn trong ngày của các nhân viên
    const bookingsInDay = await prisma.lich_hen.findMany({
      where: {
        nhan_vien_id: { in: staffList.map(s => s.id) },
        ngay: { gte: startOfDay, lte: endOfDay },
        trang_thai: { notIn: ['CANCELLED'] }
      },
      select: {
        nhan_vien_id: true,
        ngay: true
      }
    });

    // Tạo Set các nhân viên đã có lịch
    const busyStaffIds = new Set(bookingsInDay.map(b => b.nhan_vien_id));
    
    // Lọc nhân viên rảnh
    const availableStaff = staffList.filter(staff => !busyStaffIds.has(staff.id));

    console.log('Total staff:', staffList.length);
    console.log('Busy staff:', busyStaffIds.size);
    console.log('Available staff:', availableStaff.length);

    res.json({ 
      success: true, 
      data: availableStaff 
    });
  } catch (error) {
    console.error('Get available staff by date error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi server' 
    });
  }
};