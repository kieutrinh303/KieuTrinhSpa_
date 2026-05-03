// ============================================
// FILE: staff.routes.ts (CHỈ ROUTES - ĐÚNG)
// ============================================

import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { 
  getBranchSlots,
  getMyBookings,
  getTodayBookings,
  getMySchedule,
  updateBookingStatus
} from '../controllers/staff.controller';

const router = Router();

// Áp dụng middleware cho tất cả routes
router.use(authenticate);
router.use(authorize('NHAN_VIEN'));

// ============================================
// CÁC ROUTE CHO NHÂN VIÊN
// ============================================

/**
 * GET /api/staff/branch-slots
 * Lấy danh sách khung giờ trống theo chi nhánh
 */
router.get('/branch-slots', getBranchSlots);

/**
 * GET /api/staff/my-bookings
 * Lấy danh sách lịch hẹn được phân công cho nhân viên hiện tại
 */
router.get('/my-bookings', getMyBookings);

/**
 * GET /api/staff/today-bookings
 * Lấy lịch hẹn hôm nay của nhân viên
 */
router.get('/today-bookings', getTodayBookings);

/**
 * GET /api/staff/schedule
 * Lấy lịch làm việc của nhân viên (theo ngày hoặc tuần)
 * Query params: ?date=YYYY-MM-DD (nếu không có thì lấy 7 ngày tới)
 */
router.get('/schedule', getMySchedule);

/**
 * PUT /api/staff/bookings/:id/status
 * Cập nhật trạng thái lịch hẹn
 * Body: { status: "IN_PROGRESS" | "COMPLETED" | "CANCELLED" }
 */
router.put('/bookings/:id/status', updateBookingStatus);

export default router;