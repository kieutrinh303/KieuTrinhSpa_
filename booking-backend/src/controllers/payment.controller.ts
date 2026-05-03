import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import crypto from 'crypto';
import axios from 'axios';
import https from 'https';
// ============================================
// CẤU HÌNH MOMO
// ============================================
const momoConfig = {
  partnerCode: process.env.MOMO_PARTNER_CODE || "MOMO",
  accessKey: process.env.MOMO_ACCESS_KEY || 'F8BBA842ECF85',
  secretKey: process.env.MOMO_SECRET_KEY || 'K951B6PE1waDMi640xX08PD3vg6EkVlz',
  endpoint: process.env.MOMO_ENDPOINT || 'https://test-payment.momo.vn/v2/gateway/api/create',
  returnUrl: process.env.MOMO_RETURN_URL || 'http://localhost:5173/payment/result',
  notifyUrl: process.env.MOMO_NOTIFY_URL || 'http://localhost:3000/api/payments/momo/ipn',
};

// ============================================
// 1. LẤY THÔNG TIN THANH TOÁN
// ============================================
export const getPaymentByBookingId = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const booking = await prisma.lich_hen.findUnique({
      where: { id: parseInt(bookingId) },
      include: {
        hoadon: {
          include: { thanhtoan: true }
        },
        dichvu: true
      }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn' });
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// ============================================
// 2. TẠO THANH TOÁN MOMO (Ví MoMo - captureWallet)
// ============================================
export const createMomoPayment = async (req: Request, res: Response) => {
  try {
    const { booking_id } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập' });
    }

    const booking = await prisma.lich_hen.findUnique({
      where: { id: parseInt(booking_id) },
      include: { hoadon: true, khachhang: true }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn' });
    }

    const invoice = booking.hoadon;
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy hóa đơn' });
    }

    const partnerCode = process.env.MOMO_PARTNER_CODE || "MOMO";
    const accessKey = process.env.MOMO_ACCESS_KEY || "F8BBA842ECF85";
    const secretkey = process.env.MOMO_SECRET_KEY || "K951B6PE1waDMi640xX08PD3vg6EkVlz";
    
    const requestId = `${partnerCode}_${Date.now()}`;
    const orderId = `${partnerCode}_${Date.now()}`;
    const orderInfo = `Thanh toan dich vu booking ${booking.id}`;
    // ✅ THÊM booking_id VÀO REDIRECT URL
    const redirectUrl = `${process.env.MOMO_RETURN_URL || 'http://localhost:5173/payment/result'}?booking_id=${booking.id}`;
    const ipnUrl = process.env.MOMO_NOTIFY_URL || "http://localhost:3000/api/payments/momo/ipn";
    const amount = invoice.thanh_tien?.toString() || "0";
    const requestType = "captureWallet";
    const extraData = "";

    const rawSignature = 
      "accessKey=" + accessKey +
      "&amount=" + amount +
      "&extraData=" + extraData +
      "&ipnUrl=" + ipnUrl +
      "&orderId=" + orderId +
      "&orderInfo=" + orderInfo +
      "&partnerCode=" + partnerCode +
      "&redirectUrl=" + redirectUrl +
      "&requestId=" + requestId +
      "&requestType=" + requestType;

    console.log("=== MOMO RAW SIGNATURE ===");
    console.log(rawSignature);

    const signature = crypto
      .createHmac('sha256', secretkey)
      .update(rawSignature)
      .digest('hex');

    console.log("=== MOMO SIGNATURE ===");
    console.log(signature);

    const requestBody = {
      partnerCode: partnerCode,
      accessKey: accessKey,
      requestId: requestId,
      amount: parseInt(amount),
      orderId: orderId,
      orderInfo: orderInfo,
      redirectUrl: redirectUrl,
      ipnUrl: ipnUrl,
      extraData: extraData,
      requestType: requestType,
      signature: signature,
      lang: 'vi'
    };

    console.log("=== MOMO REQUEST BODY ===");
    console.log(JSON.stringify(requestBody, null, 2));

    const https = require('https');
    
    const options = {
      hostname: 'test-payment.momo.vn',
      port: 443,
      path: '/v2/gateway/api/create',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(JSON.stringify(requestBody))
      }
    };

    const momoRequest = https.request(options, (momoRes: any) => {
      let body = '';
      momoRes.on('data', (chunk: any) => { body += chunk; });
      momoRes.on('end', async () => {
        console.log("=== MOMO RESPONSE ===");
        console.log(body);
        
        try {
          const response = JSON.parse(body);
          
          if (response.resultCode === 0) {
            await prisma.thanhtoan.upsert({
              where: { hoa_don_id: invoice.id },
              update: {
                momo_order_id: orderId,
                trang_thai: 'PENDING'
              },
              create: {
                hoa_don_id: invoice.id,
                so_tien: parseInt(amount),
                phuong_thuc: 'MOMO',
                trang_thai: 'PENDING',
                momo_order_id: orderId
              }
            });

            res.json({
              success: true,
              payUrl: response.payUrl,
              qrCodeUrl: response.qrCodeUrl,
              orderId: response.orderId
            });
          } else {
            res.json({
              success: false,
              message: response.message || 'Tạo thanh toán thất bại',
              resultCode: response.resultCode
            });
          }
        } catch (error) {
          console.error('Parse Momo response error:', error);
          res.status(500).json({
            success: false,
            message: 'Lỗi xử lý phản hồi từ MoMo'
          });
        }
      });
    });

    momoRequest.on('error', (error: any) => {
      console.error('Momo request error:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi kết nối MoMo: ' + error.message
      });
    });

    momoRequest.write(JSON.stringify(requestBody));
    momoRequest.end();

  } catch (error) {
    console.error('Create Momo payment error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// ============================================
// 3. IPN HANDLER
// ============================================
export const momoIpnHandler = async (req: Request, res: Response) => {
  try {
    const momoParams = req.body;
    console.log('Momo IPN received:', momoParams);

    const { orderId, resultCode, transId } = momoParams;

    const payment = await prisma.thanhtoan.findFirst({
      where: { momo_order_id: orderId },
      include: { hoadon: true }
    });

    if (!payment) {
      console.error('Payment not found for orderId:', orderId);
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (resultCode === 0) {
      await prisma.$transaction([
        prisma.thanhtoan.update({
          where: { id: payment.id },
          data: {
            trang_thai: 'SUCCESS',
            paid_at: new Date(),
            momo_trans_id: transId
          }
        }),
        prisma.hoadon.update({
          where: { id: payment.hoa_don_id! },
          data: { trang_thai: 'PAID' }
        }),
        prisma.lich_hen.update({
          where: { id: payment.hoadon?.lich_hen_id! },
          data: { trang_thai: 'CONFIRMED' }
        })
      ]);
      
      console.log(`Payment successful for orderId: ${orderId}`);
    } else {
      await prisma.thanhtoan.update({
        where: { id: payment.id },
        data: {
          trang_thai: 'FAILED',
          momo_result_code: resultCode
        }
      });
      
      console.log(`Payment failed for orderId: ${orderId}, resultCode: ${resultCode}`);
    }

    res.status(204).send();
    
  } catch (error) {
    console.error('Momo IPN error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// ============================================
// 4. RETURN URL HANDLER
// ============================================
export const momoReturnHandler = async (req: Request, res: Response) => {
  const { orderId, resultCode, message } = req.query;
  
  if (resultCode === '0') {
    res.redirect(`${process.env.FRONTEND_URL}/payment/result?status=success&orderId=${orderId}`);
  } else {
    res.redirect(`${process.env.FRONTEND_URL}/payment/result?status=failed&orderId=${orderId}&message=${message}`);
  }
};

// ============================================
// 5. THANH TOÁN TIỀN MẶT
// ============================================
export const processCashPayment = async (req: Request, res: Response) => {
  try {
    const { booking_id } = req.body;
    const userId = (req as any).user?.id;

    if (!booking_id || isNaN(parseInt(booking_id))) {
      return res.status(400).json({ success: false, message: "ID lịch hẹn không hợp lệ" });
    }

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const booking = await prisma.lich_hen.findUnique({
      where: { id: parseInt(booking_id) },
      include: { hoadon: true }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn' });
    }

    const invoice = booking.hoadon;
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy hóa đơn' });
    }

    const existingPayment = await prisma.thanhtoan.findFirst({
      where: { hoa_don_id: invoice.id }
    });

    if (existingPayment) {
      await prisma.lich_hen.update({
        where: { id: booking.id },
        data: { trang_thai: 'CONFIRMED' }
      });
      
      return res.json({
        success: true,
        message: 'Lịch hẹn đã được xác nhận!'
      });
    }

    await prisma.$transaction([
      prisma.thanhtoan.create({
        data: {
          hoa_don_id: invoice.id,
          so_tien: invoice.thanh_tien,
          phuong_thuc: 'CASH',
          trang_thai: 'SUCCESS',
          paid_at: new Date()
        }
      }),
      prisma.hoadon.update({
        where: { id: invoice.id },
        data: { trang_thai: 'PAID' }
      }),
      prisma.lich_hen.update({
        where: { id: booking.id },
        data: { trang_thai: 'CONFIRMED' }
      })
    ]);

    res.json({
      success: true,
      message: 'Đặt lịch thành công! Vui lòng đến đúng giờ.'
    });

  } catch (error) {
    console.error('Cash payment error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// ============================================
// 6. TẠO THANH TOÁN THẺ ATM (payWithMethod)
// ============================================
export const createCardPayment = async (req: Request, res: Response) => {
  try {
    const { booking_id } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập' });
    }

    const booking = await prisma.lich_hen.findUnique({
      where: { id: parseInt(booking_id) },
      include: { hoadon: true, khachhang: true }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn' });
    }

    const invoice = booking.hoadon;
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy hóa đơn' });
    }

    const partnerCode = process.env.MOMO_PARTNER_CODE || "MOMO";
    const accessKey = process.env.MOMO_ACCESS_KEY || "F8BBA842ECF85";
    const secretkey = process.env.MOMO_SECRET_KEY || "K951B6PE1waDMi640xX08PD3vg6EkVlz";
    
    const requestId = `${partnerCode}_${Date.now()}`;
    const orderId = `${partnerCode}_${Date.now()}`;
    const orderInfo = `Thanh toan dich vu booking ${booking.id}`;
    // ✅ THÊM booking_id VÀO REDIRECT URL
    const redirectUrl = `${process.env.MOMO_RETURN_URL || 'http://localhost:5173/payment/result'}?booking_id=${booking.id}`;
    const ipnUrl = process.env.MOMO_NOTIFY_URL || "http://localhost:3000/api/payments/momo/ipn";
    const amount = invoice.thanh_tien?.toString() || "0";
    const requestType = "payWithMethod";
    const extraData = "";
    const paymentCode = "T8Qii53fAXyUftPV3m9ysyRhEanUs9KlOPfHgpMR0ON50U10Bh+vZdpJU7VY4z+Z2y77fJHkoDc69scwwzLuW5MzeUKTwPo3ZMaB29imm6YulqnWfTkgzqRaion+EuD7FN9wZ4aXE1+mRt0gHsU193y+yxtRgpmY7SDMU9hCKoQtYyHsfFR5FUAOAKMdw2fzQqpToei3rnaYvZuYaxolprm9+/+WIETnPUDlxCYOiw7vPeaaYQQH0BF0TxyU3zu36ODx980rJvPAgtJzH1gUrlxcSS1HQeQ9ZaVM1eOK/jl8KJm6ijOwErHGbgf/hVymUQG65rHU2MWz9U8QUjvDWA==";
    const orderGroupId = "";
    const autoCapture = true;
    const lang = "vi";

    const rawSignature = 
      "accessKey=" + accessKey +
      "&amount=" + amount +
      "&extraData=" + extraData +
      "&ipnUrl=" + ipnUrl +
      "&orderId=" + orderId +
      "&orderInfo=" + orderInfo +
      "&partnerCode=" + partnerCode +
      "&redirectUrl=" + redirectUrl +
      "&requestId=" + requestId +
      "&requestType=" + requestType;

    console.log("=== MOMO CARD PAYMENT RAW SIGNATURE ===");
    console.log(rawSignature);

    const signature = crypto
      .createHmac('sha256', secretkey)
      .update(rawSignature)
      .digest('hex');

    console.log("=== MOMO CARD PAYMENT SIGNATURE ===");
    console.log(signature);

    const requestBody = {
      partnerCode: partnerCode,
      partnerName: "BeautyBooking",
      storeId: "BeautyStore",
      requestId: requestId,
      amount: parseInt(amount),
      orderId: orderId,
      orderInfo: orderInfo,
      redirectUrl: redirectUrl,
      ipnUrl: ipnUrl,
      lang: lang,
      requestType: requestType,
      autoCapture: autoCapture,
      extraData: extraData,
      orderGroupId: orderGroupId,
      paymentCode: paymentCode,
      signature: signature
    };

    console.log("=== MOMO CARD PAYMENT REQUEST BODY ===");
    console.log(JSON.stringify(requestBody, null, 2));

    const https = require('https');
    
    const options = {
      hostname: 'test-payment.momo.vn',
      port: 443,
      path: '/v2/gateway/api/create',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(JSON.stringify(requestBody))
      }
    };

    const momoRequest = https.request(options, (momoRes: any) => {
      let body = '';
      momoRes.on('data', (chunk: any) => { body += chunk; });
      momoRes.on('end', async () => {
        console.log("=== MOMO CARD PAYMENT RESPONSE ===");
        console.log(body);
        
        try {
          const response = JSON.parse(body);
          
          if (response.resultCode === 0) {
            await prisma.thanhtoan.upsert({
              where: { hoa_don_id: invoice.id },
              update: {
                momo_order_id: orderId,
                trang_thai: 'PENDING'
              },
              create: {
                hoa_don_id: invoice.id,
                so_tien: parseInt(amount),
                phuong_thuc: 'MOMO',
                trang_thai: 'PENDING',
                momo_order_id: orderId
              }
            });

            res.json({
              success: true,
              payUrl: response.payUrl,
              qrCodeUrl: response.qrCodeUrl,
              orderId: response.orderId
            });
          } else {
            res.json({
              success: false,
              message: response.message || 'Tạo thanh toán thất bại',
              resultCode: response.resultCode
            });
          }
        } catch (error) {
          console.error('Parse Momo response error:', error);
          res.status(500).json({
            success: false,
            message: 'Lỗi xử lý phản hồi từ MoMo'
          });
        }
      });
    });

    momoRequest.on('error', (error: any) => {
      console.error('Momo request error:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi kết nối MoMo: ' + error.message
      });
    });

    momoRequest.write(JSON.stringify(requestBody));
    momoRequest.end();

  } catch (error) {
    console.error('Create card payment error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

// ============================================
// 7. LẤY LỊCH SỬ THANH TOÁN CỦA KHÁCH HÀNG
// ============================================
export const getPaymentHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const customer = await prisma.khachhang.findUnique({
      where: { account_id: userId }
    });

    if (!customer) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khách hàng" });
    }

    const payments = await prisma.thanhtoan.findMany({
      where: {
        hoadon: {
          lich_hen: {
            khach_hang_id: customer.id
          }
        }
      },
      include: {
        hoadon: {
          include: {
            lich_hen: {
              include: { dichvu: true, chinhanh: true }
            }
          }
        }
      },
      orderBy: { paid_at: "desc" }
    });

    const formattedPayments = payments.map(payment => ({
      id: payment.id,
      so_tien: payment.so_tien,
      phuong_thuc: payment.phuong_thuc,
      trang_thai: payment.trang_thai,
      paid_at: payment.paid_at,
      hoadon: payment.hoadon ? {
        thanh_tien: payment.hoadon.thanh_tien,
        giam_gia: payment.hoadon.giam_gia,
        lich_hen: payment.hoadon.lich_hen ? {
          ma_lich_hen: payment.hoadon.lich_hen.ma_lich_hen,
          ngay: payment.hoadon.lich_hen.ngay,
          gio_bat_dau: payment.hoadon.lich_hen.gio_bat_dau,
          gio_ket_thuc: payment.hoadon.lich_hen.gio_ket_thuc,
          dichvu: payment.hoadon.lich_hen.dichvu,
          chinhanh: payment.hoadon.lich_hen.chinhanh
        } : null
      } : null
    }));

    res.json({ 
      success: true, 
      data: formattedPayments 
    });
  } catch (error) {
    console.error("Get payment history error:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ============================================
// 8. CẬP NHẬT TRẠNG THÁI THANH TOÁN THỦ CÔNG
// ============================================
export const manualUpdatePayment = async (req: Request, res: Response) => {
  try {
    const { booking_id } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    console.log('=== MANUAL UPDATE ===');
    console.log('booking_id:', booking_id);
    console.log('userId:', userId);

    // Kiểm tra booking có tồn tại không
    const booking = await prisma.lich_hen.findUnique({
      where: { id: parseInt(booking_id) },
      include: { hoadon: true }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy lịch hẹn' });
    }

    const invoice = booking.hoadon;
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy hóa đơn' });
    }

    // Kiểm tra quyền (chủ nhân hoặc admin)
    const account = await prisma.taikhoan.findUnique({
      where: { id: userId },
      include: { vaitro: true, khachhang: true }
    });

    const isAdmin = account?.vaitro?.role_name === 'ADMIN';
    const isOwner = booking.khach_hang_id === account?.khachhang?.id;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ success: false, message: 'Không có quyền cập nhật' });
    }

    // Kiểm tra thanh toán đã tồn tại
    const existingPayment = await prisma.thanhtoan.findFirst({
      where: { hoa_don_id: invoice.id }
    });

    // Nếu đã có thanh toán thành công, thoát (không cập nhật lại)
    if (existingPayment && existingPayment.trang_thai === 'SUCCESS') {
      return res.json({ 
        success: true, 
        message: 'Thanh toán đã được cập nhật trước đó' 
      });
    }

    // Cập nhật hoặc tạo mới thanh toán
    if (existingPayment) {
      await prisma.thanhtoan.update({
        where: { id: existingPayment.id },
        data: { trang_thai: 'SUCCESS', paid_at: new Date() }
      });
    } else {
      await prisma.thanhtoan.create({
        data: {
          hoa_don_id: invoice.id,
          so_tien: invoice.thanh_tien,
          phuong_thuc: 'MOMO',
          trang_thai: 'SUCCESS',
          paid_at: new Date()
        }
      });
    }

    // Cập nhật hóa đơn thành PAID (đã thanh toán)
    await prisma.hoadon.update({
      where: { id: invoice.id },
      data: { trang_thai: 'PAID' }
    });

    // ❌ KHÔNG cập nhật lịch hẹn thành CONFIRMED
    // Lịch hẹn vẫn giữ nguyên trạng thái PENDING, chờ admin xác nhận
    // await prisma.lich_hen.update({
    //   where: { id: parseInt(booking_id) },
    //   data: { trang_thai: 'CONFIRMED' }
    // });

    console.log('✅ Manual update successful for booking:', booking_id);
    console.log('   - Payment: SUCCESS');
    console.log('   - Invoice: PAID');
    console.log('   - Booking: remains PENDING (awaiting admin confirmation)');

    res.json({ 
      success: true, 
      message: 'Đã cập nhật thanh toán thành công. Lịch hẹn đang chờ admin xác nhận.' 
    });
  } catch (error) {
    console.error('Manual update error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi cập nhật: ' + (error as any).message 
    });
  }
};
export const confirmCashPayment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params; // id của thanh toán
    const userId = (req as any).user?.id;
    const userRole = (req as any).user?.role;

    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });
    if (userRole !== 'ADMIN' && userRole !== 'NHAN_VIEN') {
      return res.status(403).json({ success: false, message: 'Chỉ admin/nhân viên mới được xác nhận' });
    }

    const payment = await prisma.thanhtoan.findUnique({
      where: { id: Number(id) },
      include: { hoadon: { include: { lich_hen: true } } }
    });

    if (!payment) return res.status(404).json({ success: false, message: 'Không tìm thấy thanh toán' });
    if (payment.phuong_thuc !== 'CASH') {
      return res.status(400).json({ success: false, message: 'Chỉ hỗ trợ xác nhận thanh toán tiền mặt' });
    }
    if (payment.trang_thai === 'SUCCESS') {
      return res.status(400).json({ success: false, message: 'Thanh toán này đã được xác nhận trước đó' });
    }

    // Cập nhật transaction
    await prisma.$transaction([
      prisma.thanhtoan.update({
        where: { id: payment.id },
        data: { trang_thai: 'SUCCESS', paid_at: new Date() }
      }),
      prisma.hoadon.update({
        where: { id: payment.hoa_don_id! },
        data: { trang_thai: 'PAID' }
      }),
      prisma.lich_hen.update({
        where: { id: payment.hoadon!.lich_hen_id! },
        data: { trang_thai: 'CONFIRMED' }
      })
    ]);

    res.json({ success: true, message: 'Đã xác nhận thanh toán tiền mặt thành công' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};