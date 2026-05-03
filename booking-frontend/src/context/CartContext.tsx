import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  dich_vu_id: number;
  ten_dich_vu: string;
  gia: number;
  thoi_gian: number;
  mo_ta?: string;
  nhan_vien_id?: number;
}

interface CartContextType {
  items: CartItem[];
  groupId: string | null;
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: number) => void;
  removeAllFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  totalTime: number;
  isInCart: (id: number) => boolean;
  generateNewGroupId: () => string;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [groupId, setGroupId] = useState<string | null>(null);

  // Tạo group_id mới
  const generateNewGroupId = () => {
    const newGroupId = `GR${Date.now()}${Math.random().toString(36).substring(2, 6)}`;
    setGroupId(newGroupId);
    return newGroupId;
  };

  // Load cart và groupId từ localStorage khi component mount
  useEffect(() => {
    const savedCart = localStorage.getItem('bookingCart');
    const savedGroupId = localStorage.getItem('bookingGroupId');
    
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to load cart:', e);
      }
    }
    
    if (savedGroupId) {
      setGroupId(savedGroupId);
    }
  }, []);

  // Save cart và groupId to localStorage khi thay đổi
  useEffect(() => {
    localStorage.setItem('bookingCart', JSON.stringify(items));
    
    if (groupId) {
      localStorage.setItem('bookingGroupId', groupId);
    } else {
      localStorage.removeItem('bookingGroupId');
    }
  }, [items, groupId]);

  // Thêm vào giỏ hàng
  const addToCart = (item: CartItem) => {
    setItems(prev => {
      // Kiểm tra nếu đã có thì không thêm trùng
      const exists = prev.some(i => i.dich_vu_id === item.dich_vu_id);
      if (exists) return prev;
      
      // Nếu giỏ đang rỗng, tạo group_id mới
      if (prev.length === 0) {
        generateNewGroupId();
      }
      
      return [...prev, item];
    });
  };

  // Xóa 1 item khỏi giỏ
  const removeFromCart = (id: number) => {
    setItems(prev => {
      const newItems = prev.filter(item => item.dich_vu_id !== id);
      
      // Nếu giỏ hàng trống sau khi xóa, xóa luôn groupId
      if (newItems.length === 0) {
        setGroupId(null);
      }
      
      return newItems;
    });
  };

  // Xóa tất cả item trùng (giống removeFromCart)
  const removeAllFromCart = (id: number) => {
    removeFromCart(id);
  };

  // Cập nhật số lượng (với dịch vụ chỉ có 0 hoặc 1)
  const updateQuantity = (id: number, quantity: number) => {
    if (quantity === 0) {
      removeFromCart(id);
    }
  };

  // Xóa toàn bộ giỏ hàng
  const clearCart = () => {
    setItems([]);
    setGroupId(null);
    localStorage.removeItem('bookingCart');
    localStorage.removeItem('bookingGroupId');
  };

  // Kiểm tra dịch vụ đã có trong giỏ chưa
  const isInCart = (id: number) => {
    return items.some(item => item.dich_vu_id === id);
  };

  // Tính toán tổng
  const totalItems = items.length;
  const totalPrice = items.reduce((sum, item) => sum + (item.gia || 0), 0);
  const totalTime = items.reduce((sum, item) => sum + (item.thoi_gian || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        groupId,
        addToCart,
        removeFromCart,
        removeAllFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        totalTime,
        isInCart,
        generateNewGroupId,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};