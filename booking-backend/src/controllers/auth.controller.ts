import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt'; // ✅ THÊM DÒNG NÀY
import prisma from '../utils/prisma';
import { sendOTPEmail } from '../utils/email';
import passport from 'passport';
import '../config/passport';
import { OAuth2Client } from 'google-auth-library';

// ============================================
// 1. GOOGLE OAUTH
// ============================================

export const googleAuth = passport.authenticate('google', {
  scope: ['profile', 'email']
});

export const googleCallback = (req: Request, res: Response) => {
  try {
    const { token, user } = req.user as any;
    // ✅ SỬA: dùng biến môi trường thay vì localhost cứng
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${FRONTEND_URL}/auth/google/callback?token=${token}&user=${encodeURIComponent(JSON.stringify(user))}`);
  } catch (error) {
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${FRONTEND_URL}/login?error=google_auth_failed`);
  }
};

export const googleLogin = async (req: Request, res: Response) => {
  try {
    const { credential } = req.body;
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();
    if (!payload) {
      return res.status(401).json({ success: false, message: 'Xác thực thất bại' });
    }
    const { email, name, picture, sub } = payload;

    let account = await prisma.taikhoan.findFirst({
      where: { OR: [{ email: email! }, { provider_id: sub }] },
      include: { vaitro: true, khachhang: true }
    });

    if (!account) {
      account = await prisma.taikhoan.create({
        data: {
          email: email!,
          password_hash: '',
          role_id: 3,
          status: 'ACTIVE',
          provider: 'GOOGLE',
          provider_id: sub,
          avatar_url: picture || null
        },
        include: { vaitro: true, khachhang: true }
      });
      await prisma.khachhang.create({
        data: {
          account_id: account.id,
          ho_ten: name || email?.split('@')[0] || 'Khách hàng Google',
          sdt: null,
          gioi_tinh: null,
          ngay_sinh: null,
          diem_thuong: 0
        }
      });
      account = await prisma.taikhoan.findFirst({
        where: { id: account.id },
        include: { vaitro: true, khachhang: true }
      });
    }

    let userInfo = null;
    if (account?.khachhang) {
      userInfo = {
        id: account.khachhang.id,
        ho_ten: account.khachhang.ho_ten,
        sdt: account.khachhang.sdt,
        diem_thuong: account.khachhang.diem_thuong
      };
    }

    const token = jwt.sign(
      { id: account!.id, email: account!.email, role: account!.vaitro?.role_name },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: account!.id,
        email: account!.email,
        role: account!.vaitro?.role_name,
        info: userInfo
      }
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({ success: false, message: 'Đăng nhập Google thất bại' });
  }
};

// ============================================
// 2. ĐĂNG KÝ
// ============================================
export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, ho_ten, sdt, gioi_tinh, ngay_sinh } = req.body;

    if (!email || !password || !ho_ten) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin (email, mật khẩu, họ tên)' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Email không hợp lệ' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu phải có ít nhất 6 ký tự' });
    }

    const existingUser = await prisma.taikhoan.findFirst({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email đã được đăng ký' });
    }

    // ✅ SỬA: hash password trước khi lưu
    const hashedPassword = await bcrypt.hash(password, 10);

    const account = await prisma.taikhoan.create({
      data: { email, password_hash: hashedPassword, role_id: 3, status: 'ACTIVE', provider: 'LOCAL' }
    });

    await prisma.khachhang.create({
      data: {
        account_id: account.id,
        ho_ten,
        sdt: sdt || null,
        gioi_tinh: gioi_tinh || null,
        ngay_sinh: ngay_sinh ? new Date(ngay_sinh) : null,
        diem_thuong: 0
      }
    });

    res.status(201).json({ success: true, message: 'Đăng ký thành công! Vui lòng đăng nhập.' });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra. Vui lòng thử lại sau.' });
  }
};

// ============================================
// 3. ĐĂNG NHẬP
// ============================================
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email và mật khẩu' });
    }

    const account = await prisma.taikhoan.findFirst({
      where: { email },
      include: { vaitro: true, khachhang: true, nhanvien: true }
    });

    // ✅ SỬA: kiểm tra account trước, sau đó dùng bcrypt.compare
    if (!account) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });
    }

    const isPasswordValid = await bcrypt.compare(password, account.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Email hoặc mật khẩu không đúng' });
    }

    if (account.status !== 'ACTIVE') {
      let message = 'Tài khoản chưa được kích hoạt';
      if (account.status === 'BLOCKED') message = 'Tài khoản đã bị khóa. Vui lòng liên hệ admin.';
      return res.status(401).json({ success: false, message });
    }

    await prisma.taikhoan.update({
      where: { id: account.id },
      data: { last_login: new Date() }
    });

    const token = jwt.sign(
      { 
        id: account.id, 
        email: account.email, 
        role: account.vaitro?.role_name,
        nhanvien_id: account.nhanvien?.id || null
      },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    let userInfo = null;
    if (account.vaitro?.role_name === 'KHACH_HANG' && account.khachhang) {
      userInfo = {
        id: account.khachhang.id,
        ho_ten: account.khachhang.ho_ten,
        sdt: account.khachhang.sdt,
        diem_thuong: account.khachhang.diem_thuong
      };
    } else if (account.vaitro?.role_name === 'NHAN_VIEN' && account.nhanvien) {
      userInfo = {
        id: account.nhanvien.id,
        ho_ten: account.nhanvien.ho_ten,
        sdt: account.nhanvien.sdt,
        chuc_vu: account.nhanvien.chuc_vu,
        chi_nhanh_id: account.nhanvien.chi_nhanh_id
      };
    }

    res.json({
      success: true,
      message: 'Đăng nhập thành công!',
      token,
      user: { 
        id: account.id, 
        email: account.email, 
        role: account.vaitro?.role_name, 
        info: userInfo,
        nhanvien_id: account.nhanvien?.id || null
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra. Vui lòng thử lại sau.' });
  }
};

// ============================================
// 4. QUÊN MẬT KHẨU & OTP
// ============================================

const otpStore: { [email: string]: { otp: string; expiresAt: number; verified: boolean } } = {};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email' });
    }

    const account = await prisma.taikhoan.findFirst({ where: { email } });
    if (!account) {
      return res.status(404).json({ success: false, message: 'Email không tồn tại trong hệ thống' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[email] = { otp, expiresAt: Date.now() + 5 * 60 * 1000, verified: false };

    const emailSent = await sendOTPEmail(email, otp);
    if (emailSent) {
      res.json({ success: true, message: 'Mã OTP đã được gửi đến email của bạn.' });
    } else {
      console.log(`📧 Mã OTP cho ${email}: ${otp}`);
      res.json({ success: true, message: `Mã OTP: ${otp} (kiểm tra terminal)`, dev_otp: otp });
    }
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra. Vui lòng thử lại sau.' });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập email và mã OTP' });
    }

    const tokenData = otpStore[email];
    if (!tokenData) {
      return res.status(400).json({ success: false, message: 'Yêu cầu không hợp lệ. Vui lòng thử lại.' });
    }
    if (tokenData.expiresAt < Date.now()) {
      delete otpStore[email];
      return res.status(400).json({ success: false, message: 'Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.' });
    }
    if (tokenData.otp !== otp) {
      return res.status(400).json({ success: false, message: 'Mã OTP không đúng. Vui lòng thử lại.' });
    }

    otpStore[email].verified = true;
    res.json({ success: true, message: 'Xác thực thành công. Vui lòng nhập mật khẩu mới.' });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra. Vui lòng thử lại sau.' });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, new_password, confirm_password } = req.body;
    if (!email || !new_password || !confirm_password) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ thông tin' });
    }
    if (new_password !== confirm_password) {
      return res.status(400).json({ success: false, message: 'Mật khẩu xác nhận không khớp' });
    }
    if (new_password.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu phải có ít nhất 6 ký tự' });
    }

    const tokenData = otpStore[email];
    if (!tokenData || !tokenData.verified) {
      return res.status(400).json({ success: false, message: 'Yêu cầu không hợp lệ. Vui lòng thử lại.' });
    }

    // ✅ SỬA: hash mật khẩu mới
    const hashedPassword = await bcrypt.hash(new_password, 10);
    await prisma.taikhoan.update({ where: { email }, data: { password_hash: hashedPassword } });
    delete otpStore[email];

    res.json({ success: true, message: 'Đặt lại mật khẩu thành công! Vui lòng đăng nhập.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra. Vui lòng thử lại sau.' });
  }
};

// ============================================
// 5. PROFILE
// ============================================

export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập' });
    }

    const account = await prisma.taikhoan.findUnique({
      where: { id: userId },
      include: { vaitro: true, khachhang: true, nhanvien: { include: { chinhanh: true } } }
    });

    if (!account) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    }
    res.json({ success: true, data: account });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra. Vui lòng thử lại sau.' });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { ho_ten, sdt, gioi_tinh, ngay_sinh } = req.body;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập' });
    }

    const account = await prisma.taikhoan.findUnique({
      where: { id: userId },
      include: { vaitro: true }
    });
    if (!account) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    }

    if (account.vaitro?.role_name === 'KHACH_HANG') {
      await prisma.khachhang.update({
        where: { account_id: userId },
        data: { ho_ten: ho_ten || undefined, sdt: sdt || undefined, gioi_tinh: gioi_tinh || undefined, ngay_sinh: ngay_sinh ? new Date(ngay_sinh) : undefined }
      });
    }
    res.json({ success: true, message: 'Cập nhật thông tin thành công' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra. Vui lòng thử lại sau.' });
  }
};

export const changePassword = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { old_password, new_password } = req.body;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập' });
    }
    if (!old_password || !new_password) {
      return res.status(400).json({ success: false, message: 'Vui lòng nhập mật khẩu cũ và mật khẩu mới' });
    }
    if (new_password.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }

    const account = await prisma.taikhoan.findUnique({ where: { id: userId } });
    if (!account) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản' });
    }
    
    // ✅ SỬA: dùng bcrypt.compare
    const isPasswordValid = await bcrypt.compare(old_password, account.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Mật khẩu cũ không đúng' });
    }

    // ✅ SỬA: hash mật khẩu mới
    const hashedPassword = await bcrypt.hash(new_password, 10);
    await prisma.taikhoan.update({ where: { id: userId }, data: { password_hash: hashedPassword } });
    res.json({ success: true, message: 'Đổi mật khẩu thành công' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Có lỗi xảy ra. Vui lòng thử lại sau.' });
  }
};