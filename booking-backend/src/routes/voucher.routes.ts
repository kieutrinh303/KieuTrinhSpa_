// src/routes/voucher.routes.ts
import { Router } from 'express';
import { applyVoucher, getAvailableVouchers } from '../controllers/voucher.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes (không cần đăng nhập để xem voucher)
router.get('/available', getAvailableVouchers);

// Cần đăng nhập để áp dụng voucher
router.post('/apply', authenticate, applyVoucher);

export default router;