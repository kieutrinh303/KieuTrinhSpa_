import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function hashExistingPasswords() {
  console.log('🔐 Bắt đầu hash mật khẩu cũ...');
  
  const accounts = await prisma.taikhoan.findMany();
  let updatedCount = 0;
  
  for (const account of accounts) {
    // Kiểm tra nếu password chưa được hash (không bắt đầu bằng $2b$)
    const isAlreadyHashed = account.password_hash.startsWith('$2b$');
    
    if (!isAlreadyHashed && account.password_hash.length > 0) {
      const hashedPassword = await bcrypt.hash(account.password_hash, 10);
      await prisma.taikhoan.update({
        where: { id: account.id },
        data: { password_hash: hashedPassword }
      });
      console.log(`✅ Đã hash mật khẩu cho: ${account.email}`);
      updatedCount++;
    }
  }
  
  console.log(`\n🎉 Hoàn thành! Đã hash ${updatedCount} tài khoản.`);
  await prisma.$disconnect();
}

hashExistingPasswords().catch(console.error);