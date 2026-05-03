// src/routes/customer.routes.ts
import { Router } from 'express';
import { 
  getProfile,
  updateProfile,
  getRecommendations,
  getPointsHistory
} from '../controllers/customer.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Tất cả routes đều cần authenticate
router.use(authenticate);

// Thông tin cá nhân
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

// AI: Gợi ý dịch vụ cá nhân hóa
router.get('/recommendations', getRecommendations);

// Điểm thưởng và voucher
router.get('/points-history', getPointsHistory);

export default router;