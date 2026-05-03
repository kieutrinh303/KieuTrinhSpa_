// src/routes/admin.routes.ts
import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import {
  getDashboardStats,
  getAllServices,
  createService,
  updateService,
  deleteService,
  getAllBranches,
  createBranch,
  updateBranch,
  deleteBranch,
  getAllStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  getAllCustomers,
  getAllBookings,
  updateBookingStatus,
  getRevenueByMonth,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAllVouchers,
  createVoucher,
  updateVoucher,
  deleteVoucher,
  getStaffSkills,
  assignSkill,
  removeSkill,
  updatePaymentStatus,
  reassignBooking,
  confirmBooking,
  toggleCustomerStatus,
  resetCustomerPoints,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  exportBookingsToExcel,
} from '../controllers/admin.controller';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Services
router.get('/services', getAllServices);
router.post('/services', createService);
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);

// Categories (THÊM MỚI)
router.get('/categories', getAllCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Branches
router.get('/branches', getAllBranches);
router.post('/branches', createBranch);
router.put('/branches/:id', updateBranch);
router.delete('/branches/:id', deleteBranch);

// Staff
router.get('/staff', getAllStaff);
router.post('/staff', createStaff);
router.put('/staff/:id', updateStaff);
router.delete('/staff/:id', deleteStaff);

// Customers
router.get('/customers', getAllCustomers);
router.put('/customers/:id/toggle-status', toggleCustomerStatus);
router.put('/customers/:id/reset-points', resetCustomerPoints);

router.post('/customers', createCustomer);           // Thêm
router.put('/customers/:id', updateCustomer);        // Thêm
router.delete('/customers/:id', deleteCustomer);     // Thêm
// Bookings
router.get('/bookings', getAllBookings);
router.put('/bookings/:id/status', updateBookingStatus);
router.put('/bookings/:id/confirm', confirmBooking);
// Vouchers (THÊM MỚI)
router.get('/vouchers', getAllVouchers);
router.post('/vouchers', createVoucher);
router.put('/vouchers/:id', updateVoucher);
router.delete('/vouchers/:id', deleteVoucher);

// Staff Skills (THÊM MỚI - quản lý kỹ năng nhân viên)
router.get('/staff-skills', getStaffSkills);
router.post('/staff-skills', assignSkill);
router.delete('/staff-skills/:nhan_vien_id/:dich_vu_id', removeSkill);
router.put('/bookings/:id/reassign', reassignBooking);

// Payment Status (THÊM MỚI)
router.put('/payments/:id/status', updatePaymentStatus);

// Revenue
router.get('/revenue/monthly', getRevenueByMonth);
router.get('/export/bookings', exportBookingsToExcel);

export default router;