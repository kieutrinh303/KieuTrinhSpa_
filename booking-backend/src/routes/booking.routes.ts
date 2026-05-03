import { Router } from 'express';
import { 
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  updateBookingStatus,
  getAvailableTimes,
  checkConflict,
  checkIn,
  calculatePrice
} from '../controllers/booking.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

// ============================================
// ROUTES CÔNG KHAI (KHÔNG CẦN ĐĂNG NHẬP)
// ============================================
router.get('/available-times', getAvailableTimes);
router.post('/check-conflict', checkConflict);
router.post('/calculate-price', calculatePrice);
// ============================================
// ROUTES YÊU CẦU ĐĂNG NHẬP
// ============================================
router.use(authenticate);

router.post('/', createBooking);
router.get('/my-bookings', getMyBookings);
router.get('/:id', getBookingById);
router.put('/:id/cancel', cancelBooking);
router.put('/:id/status', authorize('NHAN_VIEN', 'ADMIN'), updateBookingStatus);
router.put('/:id/check-in', authorize('NHAN_VIEN', 'ADMIN'), checkIn);

export default router;