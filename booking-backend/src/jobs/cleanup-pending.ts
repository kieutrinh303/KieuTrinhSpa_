import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// THỜI GIAN GIỮ CHỖ: 20 PHÚT
const HOLD_TIME_MINUTES = 20;

async function cleanupPendingBookings() {
  try {
    const expiryTime = new Date(Date.now() - HOLD_TIME_MINUTES * 60 * 1000);
    
    const result = await prisma.lich_hen.updateMany({
      where: {
        trang_thai: "PENDING",
        created_at: { lt: expiryTime }
      },
      data: { trang_thai: "CANCELLED" }
    });
    
    if (result.count > 0) {
      console.log(`✅ Đã tự động hủy ${result.count} lịch hẹn PENDING quá hạn`);
    }
  } catch (error) {
    console.error("Cleanup pending bookings error:", error);
  }
}

// Chạy mỗi 5 phút
setInterval(cleanupPendingBookings, 5 * 60 * 1000);

console.log(`🚀 Cron job cleanup pending bookings started (every 5 minutes, hold time: ${HOLD_TIME_MINUTES} minutes)`);

export default cleanupPendingBookings;