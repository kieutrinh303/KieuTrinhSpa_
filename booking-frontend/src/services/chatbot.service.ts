// ============================================
// FILE: chatbot.service.ts (CÓ SUGGESTIONS)
// ============================================

import api from './api';

export interface ServiceSuggestion {
  id: number;
  ten_dich_vu: string;
  gia: number;
  thoi_gian: number;
}

export interface ChatResponse {
  message: string;
  suggestions?: ServiceSuggestion[];
}

const getSessionId = (): string => {
  let sessionId = localStorage.getItem('chatSessionId');
  if (!sessionId) {
    sessionId = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();
    localStorage.setItem('chatSessionId', sessionId);
  }
  return sessionId;
};

export const sendChatMessage = async (message: string): Promise<ChatResponse> => {
  const userId = localStorage.getItem('userId');
  const sessionId = getSessionId();
  
  try {
    const response = await api.post('/chat', { 
      message, 
      userId: userId || null,
      sessionId: sessionId
    });
    
    return { 
      message: response.data.message || "🦉 Mình chưa hiểu lắm, bạn có thể hỏi lại được không?",
      suggestions: response.data.suggestions || undefined
    };
  } catch (error) {
    console.error('Chat error:', error);
    return { 
      message: "🦉 Xin lỗi bạn, mình đang gặp chút vấn đề! Vui lòng thử lại sau nhé. 💕" 
    };
  }
};

export const clearChatHistory = async (): Promise<void> => {
  const sessionId = localStorage.getItem('chatSessionId');
  if (sessionId) {
    try {
      await api.post('/chat/clear', { sessionId });
    } catch (error) {
      console.error('Clear chat history error:', error);
    } finally {
      localStorage.removeItem('chatSessionId');
    }
  }
};

export const getCurrentSessionId = (): string => {
  return getSessionId();
};