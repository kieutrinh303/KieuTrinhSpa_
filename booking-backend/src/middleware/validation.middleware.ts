// src/middleware/validation.middleware.ts
import { Request, Response, NextFunction } from 'express';
import { validationResult, body } from 'express-validator';

export const validate = (validations: any[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    res.status(400).json({ errors: errors.array() });
  };
};

// Validation rules
export const authValidation = {
  register: [
    body('email').isEmail().withMessage('Email không hợp lệ'),
    body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
    body('ho_ten').notEmpty().withMessage('Họ tên không được để trống'),
    body('sdt').optional().isMobilePhone('vi-VN').withMessage('Số điện thoại không hợp lệ')
  ],
  login: [
    body('email').isEmail().withMessage('Email không hợp lệ'),
    body('password').notEmpty().withMessage('Mật khẩu không được để trống')
  ]
};

export const bookingValidation = {
  create: [
    body('dich_vu_id').isInt().withMessage('Dịch vụ không hợp lệ'),
    body('chi_nhanh_id').isInt().withMessage('Chi nhánh không hợp lệ'),
    body('ngay').isDate().withMessage('Ngày không hợp lệ'),
    body('gio_bat_dau').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Giờ không hợp lệ')
  ]
};