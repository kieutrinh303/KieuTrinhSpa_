import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '2525'),
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const sendOTPEmail = async (to: string, otp: string) => {
  const mailOptions = {
    from: `"BeautyBooking" <no-reply@beautybooking.com>`,
    to: to,
    subject: '🔐 Mã OTP đặt lại mật khẩu - BeautyBooking',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; }
          .container { max-width: 500px; margin: 0 auto; }
          .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f3f4f6; }
          .otp-code { font-size: 32px; font-weight: bold; text-align: center; padding: 15px; background: white; border-radius: 8px; letter-spacing: 5px; }
          .footer { text-align: center; padding: 20px; font-size: 12px; color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>BeautyBooking</h2>
          </div>
          <div class="content">
            <p>Xin chào,</p>
            <p>Bạn đã yêu cầu đặt lại mật khẩu. Vui lòng sử dụng mã OTP dưới đây:</p>
            <div class="otp-code">
              ${otp}
            </div>
            <p>Mã OTP có hiệu lực trong <strong>5 phút</strong>.</p>
            <p>Nếu bạn không yêu cầu, vui lòng bỏ qua email này.</p>
          </div>
          <div class="footer">
            <p>BeautyBooking - Hệ thống đặt lịch làm đẹp</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Đã gửi OTP đến: ${to}`);
    console.log(`📧 Message ID: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('❌ Gửi email thất bại:', error);
    return false;
  }
};