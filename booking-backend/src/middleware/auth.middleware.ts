import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: any;
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // ✅ SỬA: xử lý authorization header không phân biệt hoa thường
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Vui lòng đăng nhập' });
    }

    const token = authHeader.substring(7); // Bỏ 'Bearer '

    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = decoded;
    next();
  } catch (error) {
    // ✅ SỬA: phân biệt lỗi token hết hạn
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' });
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: 'Token không hợp lệ. Vui lòng đăng nhập lại.' });
    }
    res.status(401).json({ message: 'Vui lòng đăng nhập' });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Vui lòng đăng nhập' });
    }

    // ✅ SỬA: log để debug nếu cần (có thể bỏ trong production)
    if (!roles.includes(req.user.role)) {
      console.warn(`⚠️ Truy cập bị từ chối: role=${req.user.role}, required=${roles.join(',')}`);
      return res.status(403).json({ message: 'Bạn không có quyền truy cập' });
    }

    next();
  };
};