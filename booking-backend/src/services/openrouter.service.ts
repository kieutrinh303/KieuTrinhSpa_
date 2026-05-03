import prisma from '../utils/prisma';
import axios from 'axios';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const SITE_URL = process.env.SITE_URL || 'http://localhost:3000';
const SITE_NAME = 'BeautyBooking';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

const AI_MODEL = process.env.AI_MODEL || 'openai/gpt-4o-mini';

// Lưu lịch sử chat theo session
const chatHistory: { [sessionId: string]: Array<{ role: string; content: string }> } = {};

const MAX_HISTORY_MESSAGES = 20;

// Cache cho fallback responses
const fallbackCache: { [key: string]: { response: string; expiresAt: number } } = {};

// ============================================
// 1. HÀM EXTRACT SUGGESTIONS TỪ TIN NHẮN NGƯỜI DÙNG
// ============================================
interface ServiceSuggestion {
  id: number;
  ten_dich_vu: string;
  gia: number;
  thoi_gian: number;
}

// Danh sách dịch vụ mẫu (có thể lấy từ database trong thực tế)
const SERVICE_DB: ServiceSuggestion[] = [
  // DA_MAT (1-7)
  { id: 1, ten_dich_vu: "Chăm sóc da cơ bản", gia: 300000, thoi_gian: 60 },
  { id: 2, ten_dich_vu: "Trị mụn", gia: 450000, thoi_gian: 75 },
  { id: 3, ten_dich_vu: "Dưỡng trắng da", gia: 500000, thoi_gian: 70 },
  { id: 4, ten_dich_vu: "Trẻ hóa da", gia: 600000, thoi_gian: 80 },
  { id: 5, ten_dich_vu: "Peel da", gia: 400000, thoi_gian: 60 },
  { id: 6, ten_dich_vu: "Thải độc da", gia: 350000, thoi_gian: 60 },
  { id: 7, ten_dich_vu: "Facial thư giãn", gia: 320000, thoi_gian: 60 },
  // MASSAGE (8-13)
  { id: 8, ten_dich_vu: "Massage body", gia: 400000, thoi_gian: 60 },
  { id: 9, ten_dich_vu: "Massage cổ vai gáy", gia: 300000, thoi_gian: 45 },
  { id: 10, ten_dich_vu: "Massage đá nóng", gia: 450000, thoi_gian: 70 },
  { id: 11, ten_dich_vu: "Massage Thái", gia: 500000, thoi_gian: 90 },
  { id: 12, ten_dich_vu: "Massage bầu", gia: 550000, thoi_gian: 60 },
  { id: 13, ten_dich_vu: "Massage chân", gia: 250000, thoi_gian: 40 },
  // NAIL (14-18)
  { id: 14, ten_dich_vu: "Cắt da – sơn móng", gia: 150000, thoi_gian: 45 },
  { id: 15, ten_dich_vu: "Sơn gel", gia: 200000, thoi_gian: 60 },
  { id: 16, ten_dich_vu: "Đắp bột / đắp gel", gia: 300000, thoi_gian: 90 },
  { id: 17, ten_dich_vu: "Vẽ nail nghệ thuật", gia: 350000, thoi_gian: 90 },
  { id: 18, ten_dich_vu: "Chăm sóc móng", gia: 180000, thoi_gian: 60 },
  // TRIET_LONG (19-22)
  { id: 19, ten_dich_vu: "Triệt lông nách", gia: 250000, thoi_gian: 30 },
  { id: 20, ten_dich_vu: "Triệt lông tay chân", gia: 500000, thoi_gian: 60 },
  { id: 21, ten_dich_vu: "Triệt lông bikini", gia: 600000, thoi_gian: 60 },
  { id: 22, ten_dich_vu: "Triệt lông toàn thân", gia: 1500000, thoi_gian: 120 },
  // BODY (23-26)
  { id: 23, ten_dich_vu: "Tắm trắng", gia: 700000, thoi_gian: 90 },
  { id: 24, ten_dich_vu: "Ủ dưỡng body", gia: 500000, thoi_gian: 60 },
  { id: 25, ten_dich_vu: "Tẩy tế bào chết body", gia: 400000, thoi_gian: 60 },
  { id: 26, ten_dich_vu: "Dưỡng da body", gia: 450000, thoi_gian: 70 },
];

const extractSuggestions = (userMessage: string): ServiceSuggestion[] => {
  const msg = userMessage.toLowerCase();
  const suggestions: ServiceSuggestion[] = [];
  
  // MAPPING KEYWORD → ID DỊCH VỤ
  const keywordMappings: { keywords: string[]; serviceIds: number[] }[] = [
    // MASSAGE
    { keywords: ['massage', 'body', 'toàn thân', 'thư giãn', 'mát xa'], serviceIds: [8, 9, 10, 11, 12, 13] },
    // DA MẶT
    { keywords: ['da', 'mụn', 'dưỡng trắng', 'trẻ hóa', 'peel', 'facial', 'chăm sóc da', 'làm đẹp da'], serviceIds: [1, 2, 3, 4, 5, 6, 7] },
    // NAIL
    { keywords: ['nail', 'móng', 'sơn', 'vẽ', 'bột', 'gel'], serviceIds: [14, 15, 16, 17, 18] },
    // TRIỆT LÔNG
    { keywords: ['triệt', 'lông', 'lông nách', 'lông tay', 'lông chân', 'bikini'], serviceIds: [19, 20, 21, 22] },
    // BODY
    { keywords: ['tắm trắng', 'dưỡng body', 'tẩy tế bào', 'body'], serviceIds: [23, 24, 25, 26] },
  ];
  
  // Dịch vụ cụ thể theo từ khóa chi tiết
  const specificMappings: { keyword: string; serviceId: number }[] = [
    { keyword: 'massage body', serviceId: 8 },
    { keyword: 'massage cổ vai gáy', serviceId: 9 },
    { keyword: 'massage đá nóng', serviceId: 10 },
    { keyword: 'massage thái', serviceId: 11 },
    { keyword: 'triệt lông nách', serviceId: 19 },
    { keyword: 'triệt lông tay chân', serviceId: 20 },
    { keyword: 'sơn gel', serviceId: 15 },
    { keyword: 'vẽ nail', serviceId: 17 },
    { keyword: 'tắm trắng', serviceId: 23 },
  ];
  
  // Kiểm tra dịch vụ cụ thể trước
  for (const map of specificMappings) {
    if (msg.includes(map.keyword)) {
      const service = SERVICE_DB.find(s => s.id === map.serviceId);
      if (service && !suggestions.some(s => s.id === service.id)) {
        suggestions.push(service);
      }
    }
  }
  
  // Nếu chưa có suggestions, kiểm tra theo category
  if (suggestions.length === 0) {
    for (const map of keywordMappings) {
      const matched = map.keywords.some(keyword => msg.includes(keyword));
      if (matched) {
        for (const serviceId of map.serviceIds.slice(0, 4)) {
          const service = SERVICE_DB.find(s => s.id === serviceId);
          if (service && !suggestions.some(s => s.id === service.id)) {
            suggestions.push(service);
          }
        }
        break;
      }
    }
  }
  
  // Nếu hỏi về giá, lấy top 3 dịch vụ phổ biến
  if (msg.includes('giá') || msg.includes('bao nhiêu tiền') || msg.includes('bảng giá')) {
    if (suggestions.length === 0) {
      const popularServices = [8, 1, 14];
      for (const id of popularServices) {
        const service = SERVICE_DB.find(s => s.id === id);
        if (service) suggestions.push(service);
      }
    }
  }
  
  // Giới hạn tối đa 4 suggestions
  return suggestions.slice(0, 4);
};

// ============================================
// 2. HÀM TẠO SYSTEM PROMPT ĐỘNG TỪ CSDL
// ============================================
const createDynamicSystemPrompt = async (): Promise<string> => {
  // Lấy dữ liệu mới nhất từ CSDL
  const services = await prisma.dichvu.findMany({
    where: { trang_thai: 'ACTIVE' },
    select: { ten_dich_vu: true, gia: true, thoi_gian: true, danh_muc_id: true }
  });
  
  const vouchers = await prisma.voucher.findMany({
    where: { 
      trang_thai: 'ACTIVE', 
      ngay_bat_dau: { lte: new Date() }, 
      ngay_ket_thuc: { gte: new Date() } 
    }
  });
  
  const branches = await prisma.chinhanh.findMany({
    where: { trang_thai: 'ACTIVE' },
    select: { ten_chi_nhanh: true, dia_chi: true, sdt: true }
  });

  // Phân loại dịch vụ theo danh mục
  const massageServices = services.filter(s => s.danh_muc_id === 2);
  const daMatServices = services.filter(s => s.danh_muc_id === 1);
  const nailServices = services.filter(s => s.danh_muc_id === 3);
  const trietLongServices = services.filter(s => s.danh_muc_id === 4);
  const bodyServices = services.filter(s => s.danh_muc_id === 5);

  // Tạo danh sách text
  const massageList = massageServices.map(s => `• ${s.ten_dich_vu}: ${s.gia?.toLocaleString()}đ (${s.thoi_gian} phút)`).join('\n');
  const daMatList = daMatServices.map(s => `• ${s.ten_dich_vu}: ${s.gia?.toLocaleString()}đ (${s.thoi_gian} phút)`).join('\n');
  const nailList = nailServices.map(s => `• ${s.ten_dich_vu}: ${s.gia?.toLocaleString()}đ (${s.thoi_gian} phút)`).join('\n');
  const trietLongList = trietLongServices.map(s => `• ${s.ten_dich_vu}: ${s.gia?.toLocaleString()}đ (${s.thoi_gian} phút)`).join('\n');
  const bodyList = bodyServices.map(s => `• ${s.ten_dich_vu}: ${s.gia?.toLocaleString()}đ (${s.thoi_gian} phút)`).join('\n');
  
  const voucherList = vouchers.map(v => `• ${v.ma_voucher}: ${v.loai_giam === 'PERCENT' ? `giảm ${v.gia_tri}%` : `giảm ${v.gia_tri?.toLocaleString()}đ`} ${v.don_hang_toi_thieu ? `(Đơn tối thiểu ${v.don_hang_toi_thieu.toLocaleString()}đ)` : ''}`).join('\n');
  
  const branchList = branches.map(b => `• ${b.ten_chi_nhanh}: ${b.dia_chi} - ${b.sdt}`).join('\n');

  return `Bạn là "Ô Cúc" - một chú cú mèo thông minh, đáng yêu, là trợ lý ảo của hệ thống đặt lịch spa Kiều Trinh.

📌 DỮ LIỆU MỚI NHẤT TỪ HỆ THỐNG (cập nhật tự động):

【MASSAGE】:
${massageList || 'Chưa có dịch vụ massage'}

【CHĂM SÓC DA】:
${daMatList || 'Chưa có dịch vụ chăm sóc da'}

【NAIL】:
${nailList || 'Chưa có dịch vụ nail'}

【TRIỆT LÔNG】:
${trietLongList || 'Chưa có dịch vụ triệt lông'}

【BODY】:
${bodyList || 'Chưa có dịch vụ body'}

【VOUCHER ĐANG ÁP DỤNG】:
${voucherList || 'Hiện tại chưa có voucher'}

【CHI NHÁNH】:
${branchList || 'Chưa có chi nhánh'}

⏰ GIỜ LÀM VIỆC: 8:00 - 20:00 hàng ngày
🔗 LINK ĐẶT LỊCH: ${FRONTEND_URL}/booking
🔗 LINK CHI TIẾT DỊCH VỤ: ${FRONTEND_URL}/services

🎯 QUY TẮC TRẢ LỜI:
- Xưng hô "tớ" hoặc "mình", gọi khách là "bạn"
- Trả lời CHÍNH XÁC dựa trên dữ liệu ở trên
- Nếu khách hỏi thông tin ngoài dữ liệu có sẵn, nói: "Tớ chưa có thông tin này, bạn vui lòng hỏi admin hoặc xem trên website nhé!"
- Nếu khách hỏi "đặt lịch như nào" → hướng dẫn chi tiết và kèm link đặt lịch
- Nếu khách hỏi về một dịch vụ cụ thể → trả lời giá, thời gian và kèm link
- Nếu khách hỏi "voucher" → liệt kê các mã đang có
- Nếu khách hỏi "chi nhánh" → cho địa chỉ cụ thể
- Luôn thân thiện, vui vẻ, dùng icon 🦉, ✨, 💆, 📅, 💅

HÃY TRẢ LỜI CỤ THỂ, CHÍNH XÁC VÀ THÂN THIỆN!`;
};

// ============================================
// 3. HÀM GỌI AI THẬT (CÓ CẬP NHẬT PROMPT ĐỘNG)
// ============================================
export const chatWithOpenRouter = async (userMessage: string, sessionId?: string): Promise<{ reply: string; suggestions: ServiceSuggestion[] }> => {
  const suggestions = extractSuggestions(userMessage);
  
  if (!OPENROUTER_API_KEY) {
    console.error('❌ OPENROUTER_API_KEY not found in .env');
    const fallbackReply = "🦉 Xin lỗi bạn, hiện tại mình chưa được cấu hình đầy đủ. Admin vui lòng thêm OPENROUTER_API_KEY vào file .env nhé!";
    return { reply: fallbackReply, suggestions };
  }

  try {
    const session = sessionId || 'default';
    
    // ✅ Lấy system prompt động từ CSDL
    const dynamicSystemPrompt = await createDynamicSystemPrompt();
    
    if (!chatHistory[session]) {
      chatHistory[session] = [{ role: 'system', content: dynamicSystemPrompt }];
    } else {
      // Cập nhật system prompt mới nhất (đồng bộ với DB)
      if (chatHistory[session][0]?.role === 'system') {
        chatHistory[session][0].content = dynamicSystemPrompt;
      } else {
        chatHistory[session].unshift({ role: 'system', content: dynamicSystemPrompt });
      }
    }

    // Giới hạn số lượng message
    chatHistory[session].push({ role: 'user', content: userMessage });
    let recentMessages = chatHistory[session];
    if (recentMessages.length > MAX_HISTORY_MESSAGES) {
      recentMessages = [recentMessages[0], ...recentMessages.slice(-MAX_HISTORY_MESSAGES + 1)];
      chatHistory[session] = recentMessages;
    }

    // Timeout cho request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: AI_MODEL,
        messages: recentMessages,
        temperature: 0.7,
        max_tokens: 800,
        top_p: 0.9
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': SITE_URL,
          'X-Title': SITE_NAME
        },
        signal: controller.signal
      }
    );

    clearTimeout(timeoutId);

    let reply = response.data.choices[0].message.content;
    if (!reply.includes('🦉')) reply += ' 🦉';
    
    chatHistory[session].push({ role: 'assistant', content: reply });
    
    return { reply, suggestions };
    
  } catch (error: any) {
    console.error('OpenRouter error:', error.response?.data || error.message);
    
    if (error.response?.status === 429) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      return chatWithOpenRouter(userMessage, sessionId);
    }
    
    const fallbackReply = getSmartFallback(userMessage);
    return { reply: fallbackReply, suggestions };
  }
};

// ============================================
// 4. FALLBACK KHI AI LỖI
// ============================================
const getSmartFallback = (message: string): string => {
  const msg = message.toLowerCase();
  const bookingLink = `${FRONTEND_URL}/booking`;
  const servicesLink = `${FRONTEND_URL}/services`;
  
  const cacheKey = msg.substring(0, 100);
  const cached = fallbackCache[cacheKey];
  if (cached && cached.expiresAt > Date.now()) {
    return cached.response;
  }
  
  let response = '';
  
  if (msg.includes('đặt lịch') || msg.includes('booking')) {
    response = `📅 Hướng dẫn đặt lịch:

1️⃣ Chọn dịch vụ tại [đây](${servicesLink})
2️⃣ Chọn chi nhánh gần bạn
3️⃣ Chọn ngày và khung giờ trống (8:00 - 20:00)
4️⃣ Xác nhận và thanh toán

👉 [ĐẶT LỊCH NGAY](${bookingLink}) 🦉`;
  } else if (msg.includes('giá') || msg.includes('bao nhiêu tiền')) {
    response = `💰 Về giá dịch vụ, bạn có thể xem chi tiết tại [đây](${servicesLink}) hoặc hỏi tớ dịch vụ cụ thể nhé! 🦉`;
  } else if (msg.includes('voucher') || msg.includes('giảm giá')) {
    response = `🎁 Hiện tại có các mã voucher: HN20 (giảm 20%), HN50K (giảm 50K). Truy cập [đặt lịch](${bookingLink}) để áp dụng nhé! 🦉`;
  } else if (msg.includes('chi nhánh') || msg.includes('địa chỉ')) {
    response = `📍 Kiều Trinh Spa có 2 chi nhánh:

🏢 Cầu Giấy: 25 Trần Thái Tông - 0988 888 001
🏢 Hà Đông: 120 Trần Phú - 0988 888 002

⏰ 8:00 - 20:00 hàng ngày. Bạn muốn đặt lịch ở chi nhánh nào? 🦉`;
  } else if (msg.includes('cảm ơn')) {
    response = `💝 Rất vui được giúp bạn! Chúc bạn một ngày tốt lành! 🦉✨`;
  } else {
    response = `🦉 Chào bạn! Mình là Ô Cúc - trợ lý ảo của Kiều Trinh Spa.

Mình có thể giúp bạn:
• 💆 Tư vấn giá dịch vụ
• 📅 Hướng dẫn đặt lịch
• 🎁 Giới thiệu voucher
• 📍 Địa chỉ chi nhánh

👉 [ĐẶT LỊCH NGAY](${bookingLink}) | [Xem dịch vụ](${servicesLink})

Bạn cần tớ giúp gì ạ? 🦉✨`;
  }
  
  fallbackCache[cacheKey] = {
    response,
    expiresAt: Date.now() + 60 * 60 * 1000
  };
  
  return response;
};

// ============================================
// 5. CÁC HÀM TIỆN ÍCH
// ============================================

export const clearChatHistory = (sessionId: string) => {
  if (chatHistory[sessionId]) delete chatHistory[sessionId];
};

export const getChatHistory = (sessionId: string) => {
  return chatHistory[sessionId] || [];
};

export const clearFallbackCache = () => {
  Object.keys(fallbackCache).forEach(key => delete fallbackCache[key]);
};

export const getServiceSuggestions = (userMessage: string): ServiceSuggestion[] => {
  return extractSuggestions(userMessage);
};