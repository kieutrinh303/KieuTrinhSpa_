import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag, ArrowRight, Clock, DollarSign } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CartPage: React.FC = () => {
  const { items, removeFromCart, clearCart, totalPrice, totalTime, totalItems } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.error('Vui lòng chọn dịch vụ trước');
      return;
    }
    // Chuyển sang trang đặt lịch với giỏ hàng
    navigate('/booking', { state: { cart: items, totalPrice, totalTime } });
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingBag size={48} className="text-gray-400" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">Giỏ hàng trống</h2>
          <p className="text-gray-500 mb-6">Chưa có dịch vụ nào trong giỏ hàng của bạn</p>
          <Link 
            to="/services" 
            className="inline-flex items-center gap-2 bg-amber-600 text-white px-6 py-3 rounded-lg hover:bg-amber-700 transition"
          >
            Khám phá dịch vụ
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <ShoppingBag size={24} className="text-amber-600" />
          Giỏ hàng ({totalItems} dịch vụ)
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Danh sách sản phẩm */}
          <div className="lg:col-span-2 space-y-3">
            {items.map((item) => (
              <div key={item.dich_vu_id} className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{item.ten_dich_vu}</h3>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock size={14} /> {item.thoi_gian} phút
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign size={14} /> {item.gia?.toLocaleString()}đ
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => removeFromCart(item.dich_vu_id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}

            <button
              onClick={clearCart}
              className="text-sm text-red-500 hover:text-red-600 mt-2 flex items-center gap-1"
            >
              <Trash2 size={14} /> Xóa tất cả
            </button>
          </div>

          {/* Thanh toán */}
          <div className="bg-white rounded-xl shadow-sm p-5 h-fit sticky top-20">
            <h3 className="font-semibold text-gray-800 mb-4">Thông tin đơn hàng</h3>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Tạm tính ({totalItems} dịch vụ)</span>
                <span>{totalPrice.toLocaleString()}đ</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Thời gian dự kiến</span>
                <span>{totalTime} phút</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between font-bold text-lg">
                  <span>Tổng cộng</span>
                  <span className="text-amber-600">{totalPrice.toLocaleString()}đ</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
            >
              Đặt lịch ngay
              <ArrowRight size={18} />
            </button>

            <Link 
              to="/services" 
              className="block text-center text-sm text-gray-500 mt-3 hover:text-amber-600"
            >
              ← Thêm dịch vụ khác
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;