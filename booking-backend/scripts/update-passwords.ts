import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const newPasswords = [
  { email: 'admin@hanoibeauty.vn', newPassword: 'Admin@123456' },
  { email: 'lan@hanoibeauty.vn', newPassword: 'Lan@123456' },
  { email: 'trang@hanoibeauty.vn', newPassword: 'Trang@123456' },
  { email: 'phuong@hanoibeauty.vn', newPassword: 'Phuong@123456' },
  { email: 'nhung@hanoibeauty.vn', newPassword: 'Nhung@123456' },
  { email: 'huong@hanoibeauty.vn', newPassword: 'Huong@123456' },
  { email: 'linh@hanoibeauty.vn', newPassword: 'Linh@123456' },
  { email: 'thao@hanoibeauty.vn', newPassword: 'Thao@123456' },
  { email: 'yen@hanoibeauty.vn', newPassword: 'Yen@123456' },
  { email: 'mai@hanoibeauty.vn', newPassword: 'Mai@123456' },
  { email: 'anh@hanoibeauty.vn', newPassword: 'Anh@123456' },
  { email: 'hoa@hanoibeauty.vn', newPassword: 'Hoa@123456' },
  { email: 'ha@hanoibeauty.vn', newPassword: 'Ha@123456' },
  { email: 'khach1@gmail.com', newPassword: 'Khach@123456' },
  { email: 'khach2@gmail.com', newPassword: 'Khach@123456' },
];

async function updatePasswords() {
  console.log('🔐 Bắt đầu cập nhật mật khẩu...\n');
  
  for (const user of newPasswords) {
    const hashedPassword = await bcrypt.hash(user.newPassword, 10);
    
    const result = await prisma.taikhoan.updateMany({
      where: { email: user.email },
      data: { password_hash: hashedPassword }
    });
    
    if (result.count > 0) {
      console.log(`✅ ${user.email} -> mật khẩu mới: ${user.newPassword}`);
    } else {
      console.log(`❌ Không tìm thấy: ${user.email}`);
    }
  }
  
  console.log('\n🎉 Hoàn tất!');
  await prisma.$disconnect();
}

updatePasswords().catch(console.error);