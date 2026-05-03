import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send, Sparkles, Feather, Mic, MicOff } from 'lucide-react';
import { sendChatMessage } from '../services/chatbot.service';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

// Message mặc định
const WELCOME_MESSAGE = `🦉 Hú hú! Chào bạn yêu quý!

Mình là Ô Cúc - trợ lý ảo thông minh của Kiều Trinh Spa. Mình có thể tư vấn về dịch vụ, giá cả, đặt lịch và giải đáp mọi thắc mắc.

✨ Hãy thử hỏi mình:
• 💆 Massage giá bao nhiêu?
• 📅 Đặt lịch như thế nào?
• 🎁 Có voucher gì không?
• 📍 Chi nhánh ở đâu?

Bạn cần mình giúp gì hôm nay nào? 💕`;

interface Message {
  role: 'user' | 'bot';
  content: string;
  suggestions?: any[];
  services?: any[];
}

const ChatBot: React.FC = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', content: WELCOME_MESSAGE }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Focus vào input khi mở chat
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Khởi tạo Web Speech API (ghi âm)
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'vi-VN';
      
      recognitionInstance.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
        // Tự động gửi sau khi nhận diện xong
        setTimeout(() => {
          if (transcript.trim()) {
            handleSend(transcript);
          }
        }, 100);
      };
      
      recognitionInstance.onerror = () => {
        setIsListening(false);
        toast.error('Không thể nhận diện giọng nói');
      };
      
      recognitionInstance.onend = () => setIsListening(false);
      setRecognition(recognitionInstance);
    } else {
      console.log('Web Speech API không được hỗ trợ');
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = useCallback(async (messageText?: string) => {
    const userMessage = (messageText || input).trim();
    if (!userMessage || isLoading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);
    setIsTyping(true);

    try {
      const response = await sendChatMessage(userMessage);
      
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: response.message,
        suggestions: response.suggestions,
        services: response.suggestions
      }]);
      setIsTyping(false);
      
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        role: 'bot', 
        content: '🦉 Xin lỗi bạn, mình đang gặp chút vấn đề! Vui lòng thử lại sau nhé. Nếu cần gấp, bạn có thể gọi hotline 1900 1234 để được hỗ trợ trực tiếp ạ! 💕' 
      }]);
      setIsTyping(false);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading]);

  const handleSendClick = () => {
    handleSend();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
    setTimeout(() => {
      handleSend(suggestion);
    }, 50);
  };

  const toggleListening = () => {
    if (isListening) {
      recognition?.stop();
      setIsListening(false);
    } else {
      try {
        recognition?.start();
        setIsListening(true);
      } catch (error) {
        console.error('Speech recognition error:', error);
        toast.error('Không thể khởi động ghi âm');
      }
    }
  };

  // Auto resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
  };

  return (
    <>
      {/* Nút chat */}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="fixed bottom-6 right-6 z-50 group"
      >
        <div className="relative">
          <div className="absolute inset-0 bg-amber-400 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition duration-500"></div>
          <div className="relative w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full shadow-lg hover:shadow-2xl transition-all duration-300 flex items-center justify-center overflow-hidden group-hover:scale-110">
            {isOpen ? (
              <X size={28} className="text-white" />
            ) : (
              <div className="relative">
                <div className="flex gap-3 mb-1">
                  <div className="w-3 h-3 bg-white rounded-full animate-blink">
                    <div className="w-1.5 h-1.5 bg-amber-800 rounded-full mx-auto mt-0.5"></div>
                  </div>
                  <div className="w-3 h-3 bg-white rounded-full animate-blink">
                    <div className="w-1.5 h-1.5 bg-amber-800 rounded-full mx-auto mt-0.5"></div>
                  </div>
                </div>
                <div className="w-3 h-2 bg-orange-400 rounded-full mx-auto"></div>
                <div className="absolute -top-1 -left-1 w-4 h-1 bg-amber-700 rounded-full rotate-[-20deg]"></div>
                <div className="absolute -top-1 -right-1 w-4 h-1 bg-amber-700 rounded-full rotate-[20deg]"></div>
              </div>
            )}
          </div>
          {!isOpen && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-ping"></div>
          )}
        </div>
      </button>

      {/* Chat window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[420px] h-[600px] bg-gradient-to-br from-white to-amber-50 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-amber-200 animate-fadeInUp">
          
          {/* Header */}
          <div className="relative bg-gradient-to-r from-amber-600 via-amber-500 to-orange-500 px-5 py-4 text-white overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-amber-400/30 rounded-full blur-xl"></div>
            
            <div className="relative flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                  <div className="relative">
                    <div className="flex gap-2 mb-1">
                      <div className="w-3.5 h-3.5 bg-white rounded-full">
                        <div className="w-2 h-2 bg-amber-800 rounded-full mx-auto mt-0.5"></div>
                      </div>
                      <div className="w-3.5 h-3.5 bg-white rounded-full">
                        <div className="w-2 h-2 bg-amber-800 rounded-full mx-auto mt-0.5"></div>
                      </div>
                    </div>
                    <div className="w-3.5 h-2 bg-orange-600 rounded-full mx-auto"></div>
                  </div>
                </div>
                <div className="absolute -top-1 -left-1 w-3 h-3 bg-amber-700 rounded-full"></div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-700 rounded-full"></div>
              </div>
              
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2">
                  Ô Cúc - Cú Mèo Thông Thái
                  <Sparkles size={16} className="text-yellow-300 animate-pulse" />
                </h3>
                <p className="text-xs text-amber-100 flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Online • Sẵn sàng tư vấn 24/7
                </p>
              </div>
            </div>
            
            <p className="text-xs text-amber-100 mt-2 ml-14 italic">"Hoot hoot! Tớ giúp gì được cho bạn hôm nay?" 🦉</p>
          </div>

          {/* Message area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-amber-50/30 to-white">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slideIn`}>
                <div className={`max-w-[85%] ${msg.role === 'user' 
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-2xl rounded-tr-none' 
                  : 'bg-white text-gray-700 rounded-2xl rounded-tl-none shadow-md border border-amber-100'} p-3`}>
                  
                  <div className="flex items-center gap-2 mb-1">
                    {msg.role === 'bot' ? (
                      <>
                        <div className="w-5 h-5 bg-amber-100 rounded-full flex items-center justify-center">
                          <span className="text-xs">🦉</span>
                        </div>
                        <span className="text-xs font-medium text-amber-600">Ô Cúc</span>
                      </>
                    ) : (
                      <>
                        <span className="text-xs opacity-70">{user?.info?.ho_ten?.split(' ').pop() || 'Bạn'}</span>
                      </>
                    )}
                  </div>
                  
                  {/* Render markdown cho link */}
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">
                    {msg.content.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
                      const match = part.match(/\[([^\]]+)\]\(([^)]+)\)/);
                      if (match) {
                        return (
                          <a 
                            key={i} 
                            href={match[2]} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-amber-600 underline hover:text-amber-700"
                          >
                            {match[1]}
                          </a>
                        );
                      }
                      return part;
                    })}
                  </p>
                  
                  {/* Hiển thị suggestions nếu có */}
                  {msg.services && msg.services.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs font-medium text-amber-600">✨ Gợi ý dịch vụ:</p>
                      <div className="flex flex-wrap gap-2">
                        {msg.services.slice(0, 3).map((service: any) => (
                          <Link
                            key={service.id}
                            to={`/services/${service.id}`}
                            onClick={() => setIsOpen(false)}
                            className="text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-full hover:bg-amber-100 transition"
                          >
                            {service.ten_dich_vu}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {/* Typing indicator */}
            {isTyping && (
              <div className="flex justify-start animate-slideIn">
                <div className="bg-white rounded-2xl rounded-tl-none p-3 shadow-md border border-amber-100">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-amber-100 rounded-full flex items-center justify-center">
                      <span className="text-xs">🦉</span>
                    </div>
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                    <span className="text-xs text-gray-400">Ô Cúc đang suy nghĩ...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick action buttons */}
          <div className="px-4 py-2 bg-amber-50/50 border-t border-amber-100 flex flex-wrap gap-2">
            <button onClick={() => handleSuggestionClick('Massage giá bao nhiêu?')} className="text-xs bg-white border border-amber-200 rounded-full px-3 py-1.5 hover:bg-amber-100 hover:border-amber-300 transition-all duration-200">
              💆 Giá massage?
            </button>
            <button onClick={() => handleSuggestionClick('Đặt lịch như thế nào?')} className="text-xs bg-white border border-amber-200 rounded-full px-3 py-1.5 hover:bg-amber-100 transition">
              📅 Đặt lịch?
            </button>
            <button onClick={() => handleSuggestionClick('Có khuyến mãi gì không?')} className="text-xs bg-white border border-amber-200 rounded-full px-3 py-1.5 hover:bg-amber-100 transition">
              🏷️ Khuyến mãi?
            </button>
            <button onClick={() => handleSuggestionClick('Chi nhánh ở đâu?')} className="text-xs bg-white border border-amber-200 rounded-full px-3 py-1.5 hover:bg-amber-100 transition">
              📍 Chi nhánh?
            </button>
          </div>

          {/* Input area */}
          <div className="p-4 border-t border-amber-100 bg-white">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyPress}
                  placeholder="Nhắn tin cho Ô Cúc nào... 🦉"
                  className="w-full resize-none border border-amber-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition pr-10"
                  rows={1}
                  style={{ maxHeight: '100px' }}
                />
              </div>
              
              {/* Nút ghi âm */}
              {recognition && (
                <button
                  onClick={toggleListening}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 ${
                    isListening 
                      ? 'bg-red-500 text-white animate-pulse' 
                      : 'bg-gray-100 text-gray-600 hover:bg-amber-100'
                  }`}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              )}
              
              {/* Nút gửi */}
              <button
                onClick={handleSendClick}
                disabled={isLoading || !input.trim()}
                className="w-11 h-11 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl hover:from-amber-600 hover:to-amber-700 transition-all duration-300 disabled:opacity-50 flex items-center justify-center shadow-md hover:shadow-lg"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="text-[10px] text-gray-400 text-center mt-2 flex items-center justify-center gap-1">
              <span>🦉</span> Ô Cúc sẽ trả lời bạn trong tích tắc!
            </p>
          </div>
        </div>
      )}

      {/* CSS animations */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-4px); }
        }
        @keyframes blink {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(0.1); }
        }
        .animate-fadeInUp { animation: fadeInUp 0.3s ease-out; }
        .animate-slideIn { animation: slideIn 0.2s ease-out; }
        .animate-bounce { animation: bounce 1s infinite; }
        .animate-blink { animation: blink 3s infinite; }
      `}</style>
    </>
  );
};

export default ChatBot;