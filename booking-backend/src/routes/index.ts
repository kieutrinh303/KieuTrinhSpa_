// src/routes/index.ts
import { Router } from 'express';
import authRoutes from './auth.routes';
import serviceRoutes from './service.routes';
import branchRoutes from './branch.routes';
import bookingRoutes from './booking.routes';
import reviewRoutes from './review.routes';
import adminRoutes from './admin.routes';
import staffRoutes from './staff.routes';
import customerRoutes from './customer.routes';
import voucherRoutes from './voucher.routes'; 
import chatRoutes from './chat.routes';
import paymentRoutes from './payment.routes';
import uploadRouter from './upload.routes';
const router = Router();

router.use('/auth', authRoutes);
router.use('/services', serviceRoutes);
router.use('/branches', branchRoutes);
router.use('/bookings', bookingRoutes);
router.use('/reviews', reviewRoutes);
router.use('/admin', adminRoutes);
router.use('/staff', staffRoutes); 
router.use('/customer', customerRoutes);
router.use('/vouchers', voucherRoutes);
router.use('/chat', chatRoutes);
router.use('/payments', paymentRoutes);
router.use('/upload', uploadRouter);
export default router;