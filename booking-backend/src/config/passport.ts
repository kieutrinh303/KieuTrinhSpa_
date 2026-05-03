import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import prisma from '../utils/prisma';
import jwt from 'jsonwebtoken';

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: 'http://localhost:5000/api/auth/google/callback',
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        
        if (!email) {
          return done(new Error('No email found from Google'), undefined);
        }

        // Tìm hoặc tạo tài khoản
        let account = await prisma.taikhoan.findFirst({
          where: {
            OR: [
              { email },
              { provider_id: profile.id }
            ]
          },
          include: { vaitro: true }
        });

        if (!account) {
          // Tạo tài khoản mới
          account = await prisma.taikhoan.create({
            data: {
              email,
              password_hash: '',
              role_id: 3,
              status: 'ACTIVE',
              provider: 'GOOGLE',
              provider_id: profile.id,
              avatar_url: profile.photos?.[0]?.value || null
            },
            include: { vaitro: true }
          });

          // Tạo thông tin khách hàng
          await prisma.khachhang.create({
            data: {
              account_id: account.id,
              ho_ten: profile.displayName || email.split('@')[0],
              diem_thuong: 0
            }
          });
        }

        // Tạo JWT token
        const token = jwt.sign(
          {
            id: account.id,
            email: account.email,
            role: account.vaitro?.role_name
          },
          process.env.JWT_SECRET!,
          { expiresIn: '7d' }
        );

        return done(null, { token, user: account });
      } catch (error) {
        return done(error as Error, undefined);
      }
    }
  )
);

export default passport;