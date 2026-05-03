import { Router } from 'express';
import { upload } from '../middleware/upload.middleware';
import { uploadReviewImage } from '../controllers/upload.controller';

const router = Router();

// Upload ảnh đánh giá (chỉ chấp nhận 1 file mỗi lần)
router.post('/review', upload.single('image'), uploadReviewImage);

export default router;