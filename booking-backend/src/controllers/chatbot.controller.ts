// ============================================
// FILE: chatbot.controller.ts (CÓ SUGGESTIONS)
// ============================================

import { Request, Response } from 'express';
import { chatWithOpenRouter, clearChatHistory as clearHistory } from '../services/openrouter.service';

export const chat = async (req: Request, res: Response) => {
  try {
    const { message, userId, sessionId } = req.body;
    
    console.log('📨 Chat request received');
    console.log('💬 Message:', message);
    console.log('🆔 SessionId:', sessionId || userId || 'default');
    
    if (!message || message.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'Vui lòng nhập nội dung tin nhắn' 
      });
    }
    
    if (message.length > 500) {
      return res.status(400).json({ 
        success: false, 
        message: 'Tin nhắn quá dài (tối đa 500 ký tự)' 
      });
    }
    
    // ✅ Gọi AI - nhận cả reply và suggestions
    const { reply, suggestions } = await chatWithOpenRouter(message, sessionId || userId || 'default');
    
    // ✅ Trả về cả message và suggestions
    res.json({ 
      success: true, 
      message: reply,
      suggestions: suggestions,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Chat error:', error);
    res.status(500).json({ 
      success: false, 
      message: "🦉 Xin lỗi bạn, mình đang gặp chút vấn đề! Vui lòng thử lại sau nhé! 💕"
    });
  }
};

export const clearChatHistory = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Thiếu sessionId' 
      });
    }
    
    clearHistory(sessionId);
    
    console.log(`🗑️ Đã xóa lịch sử chat cho session: ${sessionId}`);
    
    res.json({ 
      success: true, 
      message: 'Đã xóa lịch sử chat thành công' 
    });
    
  } catch (error) {
    console.error('❌ Clear chat history error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi khi xóa lịch sử chat' 
    });
  }
};

export const getChatHistory = async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.query;
    
    if (!sessionId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Thiếu sessionId' 
      });
    }
    
    const { getChatHistory: getHistory } = await import('../services/openrouter.service.js');
    const history = getHistory(sessionId as string);
    
    const filteredHistory = history.filter(msg => msg.role !== 'system');
    
    res.json({ 
      success: true, 
      data: filteredHistory,
      total: filteredHistory.length
    });
    
  } catch (error) {
    console.error('❌ Get chat history error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi khi lấy lịch sử chat' 
    });
  }
};