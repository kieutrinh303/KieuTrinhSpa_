// ============================================
// FILE: chat.routes.ts
// MÔ TẢ: Route cho chatbot AI
// ============================================

import { Router } from 'express';
import { chat, clearChatHistory } from '../controllers/chatbot.controller';

const router = Router();

// Gửi tin nhắn và nhận phản hồi từ AI
router.post('/', chat);

// Xóa lịch sử chat (tùy chọn)
router.post('/clear', clearChatHistory);

export default router;