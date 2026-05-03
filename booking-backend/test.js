// test.js
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function test() {
  try {
    console.log('=== KIỂM TRA MODEL CHINHANH ===');
    
    // Thử query với include
    const branch = await prisma.cHINHANH.findFirst({
      include: {
        NHANVIEN: true
      }
    });
    console.log('✓ Có thể include NHANVIEN');

    // Thử include CHINHANH_DICHVU
    try {
      await prisma.cHINHANH.findFirst({
        include: {
          CHINHANH_DICHVU: true
        }
      });
      console.log('✓ Có thể include CHINHANH_DICHVU');
    } catch (e) {
      console.log('✗ Không thể include CHINHANH_DICHVU');
    }

    console.log('\n=== KIỂM TRA MODEL CHINHANH_DICHVU ===');
    
    // Kiểm tra model CHINHANH_DICHVU
    const models = Object.keys(prisma);
    console.log('Các models có sẵn:', models.filter(m => !m.startsWith('$')));
    
    // Thử query CHINHANH_DICHVU với các tên khác nhau
    const testNames = [
      'cHINHANH_DICHVU',
      'CHINHANH_DICHVU', 
      'chinhanh_dichvu',
      'cHinhAnH_DiChVu'
    ];
    
    for (const name of testNames) {
      try {
        // @ts-ignore
        const result = await prisma[name]?.findMany();
        if (result !== undefined) {
          console.log(`✓ Tìm thấy model với tên: ${name}`);
        }
      } catch (e) {
        // Ignore
      }
    }

  } catch (error) {
    console.error('Lỗi:', error);
  } finally {
    await prisma.$disconnect();
  }
}

test();