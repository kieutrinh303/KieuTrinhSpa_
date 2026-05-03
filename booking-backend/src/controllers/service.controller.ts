import { Request, Response } from 'express';
import prisma from '../utils/prisma';

/**
 * Lấy tất cả dịch vụ (có thể lọc theo danh mục, chi nhánh, tìm kiếm)
 */
export const getAllServices = async (req: Request, res: Response) => {
  try {
    const { danh_muc_id, chi_nhanh_id, search } = req.query;

    // Xây dựng điều kiện where
    let where: any = { trang_thai: 'ACTIVE' };
    
    if (danh_muc_id) {
      where.danh_muc_id = parseInt(danh_muc_id as string);
    }

    if (search) {
      where.OR = [
        { ten_dich_vu: { contains: search as string } },
        { mo_ta: { contains: search as string } }
      ];
    }

    let services;

    // Nếu có chi_nhanh_id, lọc dịch vụ theo chi nhánh
    if (chi_nhanh_id) {
      // Lấy danh sách ID dịch vụ thuộc chi nhánh
      const branchServices = await prisma.chinhanh_dichvu.findMany({
        where: { 
          chi_nhanh_id: parseInt(chi_nhanh_id as string) 
        },
        select: { dich_vu_id: true }
      });

      const serviceIds = branchServices.map(bs => bs.dich_vu_id);
      
      // Thêm điều kiện lọc theo ID
      if (serviceIds.length > 0) {
        where.id = { in: serviceIds };
      } else {
        // Nếu chi nhánh không có dịch vụ nào, trả về mảng rỗng
        return res.json({ 
          success: true,
          data: [] 
        });
      }
    }

    // Lấy danh sách dịch vụ - ✅ THÊM hinh_anh vào select
    services = await prisma.dichvu.findMany({
      where,
      select: {
        id: true,
        ten_dich_vu: true,
        gia: true,
        thoi_gian: true,
        mo_ta: true,
        trang_thai: true,
        danh_muc_id: true,
        hinh_anh: true,  // ✅ THÊM DÒNG NÀY
        danhmuc: {
          select: {
            id: true,
            ten_danh_muc: true
          }
        },
        _count: {
          select: {
            chinhanh_dichvu: true
          }
        }
      },
      orderBy: { ten_dich_vu: 'asc' }
    });

    // Tính điểm đánh giá trung bình cho mỗi dịch vụ
    const servicesWithRating = await Promise.all(
      services.map(async (service) => {
        // Lấy đánh giá của dịch vụ
        const reviewData = await prisma.danhgia.findMany({
          where: { 
            lich_hen: {
              dich_vu_id: service.id
            }
          },
          select: { so_sao: true }
        });

        const totalRating = reviewData.reduce((sum, r) => sum + (r.so_sao || 0), 0);
        const avgRating = reviewData.length > 0 ? totalRating / reviewData.length : 0;

        return {
          ...service,
          avgRating: Number(avgRating.toFixed(1)),
          totalReviews: reviewData.length
        };
      })
    );

    res.json({ 
      success: true,
      data: servicesWithRating 
    });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi server' 
    });
  }
};

/**
 * Lấy chi tiết dịch vụ theo ID - ✅ THÊM hinh_anh
 */
export const getServiceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const serviceId = parseInt(id);

    if (isNaN(serviceId)) {
      return res.status(400).json({ 
        success: false,
        message: 'Mã dịch vụ không hợp lệ' 
      });
    }

    // Lấy thông tin dịch vụ - ✅ THÊM hinh_anh
    const service = await prisma.dichvu.findUnique({
      where: { id: serviceId },
      select: {
        id: true,
        ten_dich_vu: true,
        gia: true,
        thoi_gian: true,
        mo_ta: true,
        trang_thai: true,
        danh_muc_id: true,
        hinh_anh: true,  // ✅ THÊM DÒNG NÀY
        danhmuc: {
          select: {
            id: true,
            ten_danh_muc: true
          }
        }
      }
    });

    if (!service) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy dịch vụ' 
      });
    }

    // Lấy danh sách chi nhánh có dịch vụ này
    const branchServices = await prisma.chinhanh_dichvu.findMany({
      where: { dich_vu_id: serviceId },
      include: {
        chinhanh: {
          select: {
            id: true,
            ten_chi_nhanh: true,
            dia_chi: true,
            sdt: true
          }
        }
      }
    });

    // Lấy đánh giá của dịch vụ
    const reviews = await prisma.danhgia.findMany({
      where: { 
        lich_hen: {
          dich_vu_id: serviceId
        }
      },
      include: {
        khachhang: {
          select: {
            ho_ten: true
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    // Tính điểm đánh giá trung bình
    const totalRating = reviews.reduce((sum, r) => sum + (r.so_sao || 0), 0);
    const avgRating = reviews.length > 0 ? totalRating / reviews.length : 0;

    // Phân phối số sao
    const distribution = {
      1: reviews.filter(r => r.so_sao === 1).length,
      2: reviews.filter(r => r.so_sao === 2).length,
      3: reviews.filter(r => r.so_sao === 3).length,
      4: reviews.filter(r => r.so_sao === 4).length,
      5: reviews.filter(r => r.so_sao === 5).length,
    };

    // Lấy danh sách chi nhánh (lọc bỏ null)
    const branches = branchServices
      .map(bs => bs.chinhanh)
      .filter(branch => branch !== null);

    res.json({ 
      success: true,
      data: {
        ...service,
        branches: branches,
        reviews: {
          list: reviews,
          summary: {
            total: reviews.length,
            average: Number(avgRating.toFixed(1)),
            distribution
          }
        }
      }
    });
  } catch (error) {
    console.error('Get service error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi server' 
    });
  }
};

/**
 * Lấy dịch vụ theo danh mục
 */
export const getServicesByCategory = async (req: Request, res: Response) => {
  try {
    const { categoryId } = req.params;
    const catId = parseInt(categoryId);

    if (isNaN(catId)) {
      return res.status(400).json({ 
        success: false,
        message: 'Mã danh mục không hợp lệ' 
      });
    }

    // Kiểm tra danh mục tồn tại
    const category = await prisma.danhmuc.findUnique({
      where: { id: catId }
    });

    if (!category) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy danh mục' 
      });
    }

    const services = await prisma.dichvu.findMany({
      where: { 
        danh_muc_id: catId,
        trang_thai: 'ACTIVE'
      },
      include: {
        danhmuc: {
          select: {
            ten_danh_muc: true
          }
        },
        _count: {
          select: {
            chinhanh_dichvu: true
          }
        }
      },
      orderBy: { ten_dich_vu: 'asc' }
    });

    // Tính đánh giá cho từng dịch vụ
    const servicesWithRating = await Promise.all(
      services.map(async (service) => {
        const reviews = await prisma.danhgia.count({
          where: { 
            lich_hen: {
              dich_vu_id: service.id
            }
          }
        });

        return {
          ...service,
          totalReviews: reviews
        };
      })
    );

    res.json({ 
      success: true,
      data: servicesWithRating 
    });
  } catch (error) {
    console.error('Get services by category error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi server' 
    });
  }
};

/**
 * Lấy danh sách dịch vụ theo chi nhánh
 */
export const getServicesByBranch = async (req: Request, res: Response) => {
  try {
    const { branchId } = req.params;
    const branchIdNum = parseInt(branchId);

    if (isNaN(branchIdNum)) {
      return res.status(400).json({ 
        success: false,
        message: 'Mã chi nhánh không hợp lệ' 
      });
    }

    // Kiểm tra chi nhánh tồn tại
    const branch = await prisma.chinhanh.findUnique({
      where: { id: branchIdNum }
    });

    if (!branch) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy chi nhánh' 
      });
    }

    // Lấy danh sách dịch vụ của chi nhánh
    const branchServices = await prisma.chinhanh_dichvu.findMany({
      where: { chi_nhanh_id: branchIdNum },
      include: {
        dichvu: {
          include: {
            danhmuc: {
              select: {
                ten_danh_muc: true
              }
            }
          }
        }
      }
    });

    // Chuyển đổi dữ liệu
    const services = branchServices.map(bs => ({
      id: bs.dichvu.id,
      ten_dich_vu: bs.dichvu.ten_dich_vu,
      gia: bs.dichvu.gia,
      thoi_gian: bs.dichvu.thoi_gian,
      mo_ta: bs.dichvu.mo_ta,
      danh_muc: bs.dichvu.danhmuc?.ten_danh_muc
    }));

    res.json({ 
      success: true,
      data: services,
      branch: {
        id: branch.id,
        ten_chi_nhanh: branch.ten_chi_nhanh,
        dia_chi: branch.dia_chi
      }
    });
  } catch (error) {
    console.error('Get services by branch error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi server' 
    });
  }
};

/**
 * Lấy danh sách danh mục dịch vụ
 */
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.danhmuc.findMany({
      where: { trang_thai: 'ACTIVE' },
      orderBy: { ten_danh_muc: 'asc' }
    });

    res.json({ 
      success: true,
      data: categories 
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi server' 
    });
  }
};