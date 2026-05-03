import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import {
  getPaymentByBookingId,
  createMomoPayment,
  momoIpnHandler,
  momoReturnHandler,
  processCashPayment,
  createCardPayment,
  getPaymentHistory,
  manualUpdatePayment,
  confirmCashPayment,
} from '../controllers/payment.controller';

const router = Router();

// Public routes (Momo gọi - không cần auth)
router.post('/momo/ipn', momoIpnHandler);
router.get('/momo/return', momoReturnHandler);

// Protected routes (cần đăng nhập)
router.use(authenticate);

router.get('/booking/:bookingId', getPaymentByBookingId);
router.post('/momo/create', createMomoPayment);
router.post('/cash', processCashPayment);
router.post('/card/create', createCardPayment);
router.get('/history', getPaymentHistory);
router.post('/manual-update', manualUpdatePayment);
router.put('/:id/confirm-cash', authenticate, authorize('ADMIN', 'NHAN_VIEN'), confirmCashPayment);
export default router;