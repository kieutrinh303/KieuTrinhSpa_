import { Router } from 'express';
import {
  register,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword,
  googleAuth,
  googleCallback,
  googleLogin,
  getProfile,
  updateProfile,
  changePassword
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);  // THÊM DÒNG NÀY
router.post('/verify-otp', verifyOtp);            // THÊM DÒNG NÀY
router.post('/reset-password', resetPassword);    // THÊM DÒNG NÀY

// Google OAuth routes
router.get('/google', googleAuth);
router.get('/google/callback', googleCallback);
// Protected routes
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.put('/change-password', authenticate, changePassword);
router.post('/google-login', googleLogin);
export default router;