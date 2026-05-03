// src/routes/branch.routes.ts
import { Router } from 'express';
import { 
  getAllBranches, 
  getBranchById, 
  getAvailableStaff,
  getAvailableStaffByDate  // THÊM IMPORT
} from '../controllers/branch.controller';

const router = Router();

// ============================================
// ROUTE CỤ THỂ (ĐẶT TRƯỚC ROUTE CÓ THAM SỐ)
// ============================================

// Lấy danh sách nhân viên rảnh theo branch_id, service_id, date
router.get('/available-staff', getAvailableStaffByDate);

// Lấy danh sách nhân viên rảnh theo branch_id (cách cũ - giữ để tương thích)
router.get('/:branchId/available-staff', getAvailableStaff);

// Lấy danh sách tất cả chi nhánh
router.get('/', getAllBranches);

// Lấy chi tiết chi nhánh theo ID (ĐẶT SAU CÙNG)
router.get('/:id', getBranchById);

export default router;