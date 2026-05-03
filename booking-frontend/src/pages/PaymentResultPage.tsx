import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, Home, Calendar, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

const PaymentResultPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  const [updating, setUpdating] = useState(false);
  
  const orderId = searchParams.get('orderId');
  const message = searchParams.get('message');
  const bookingId = searchParams.get('bookingId');
  const resultCode = searchParams.get('resultCode');
  const status = searchParams.get('status');

  const updatePaymentStatus = async (id: number) => {
    if (updating) return;
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await api.post('/payments/manual-update', 
        { booking_id: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        console.log('✅ Payment status updated successfully for booking:', id);
        toast.success('Đã cập nhật trạng thái lịch hẹn!');
      } else {
        toast.error(response.data.message || 'Cập nhật thất bại');
      }
    } catch (error) {
      console.error('Update payment status error:', error);
      toast.error('Không thể cập nhật trạng thái, vui lòng liên hệ admin');
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    const success = (resultCode === '0' || status === 'success');
    setIsSuccess(success);
    
    console.log('=== Payment Result ===');
    console.log('resultCode:', resultCode);
    console.log('status:', status);
    console.log('orderId:', orderId);
    console.log('bookingId from URL:', bookingId);
    
    if (success) {
      toast.success('Thanh toán thành công!');
      
      let finalBookingId: number | null = null;
      
      // 1. Từ URL param (do backend đã thêm ?booking_id=...)
      if (bookingId) {
        finalBookingId = parseInt(bookingId);
      } 
      // 2. Fallback: từ localStorage (lưu khi tạo booking)
      else {
        const savedId = localStorage.getItem('last_booking_id');
        if (savedId) {
          finalBookingId = parseInt(savedId);
          localStorage.removeItem('last_booking_id');
        }
      }
      
      if (finalBookingId) {
        updatePaymentStatus(finalBookingId);
      } else {
        console.warn('Cannot find booking id');
        toast.error('Không tìm thấy mã lịch hẹn, vui lòng liên hệ admin');
      }
    } else if (resultCode && resultCode !== '0') {
      toast.error(message || 'Thanh toán thất bại');
    }
    
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, [resultCode, status, orderId, bookingId, message]);

  const handleRetry = () => {
    if (bookingId) {
      navigate(`/payment/${bookingId}`);
    } else {
      navigate('/booking');
    }
  };

  if (loading || isSuccess === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-white">
        <div className="text-center">
          <Loader2 size={48} className="animate-spin text-amber-600 mx-auto mb-4" />
          <p className="text-gray-500">Đang xác nhận thanh toán...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-100/30 py-12 px-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden text-center p-8">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
            isSuccess ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {isSuccess ? (
              <CheckCircle size={48} className="text-green-600" />
            ) : (
              <XCircle size={48} className="text-red-600" />
            )}
          </div>

          <h1 className={`text-2xl font-bold mb-2 ${
            isSuccess ? 'text-green-600' : 'text-red-600'
          }`}>
            {isSuccess ? 'Thanh toán thành công!' : 'Thanh toán thất bại'}
          </h1>

          <p className="text-gray-500 mb-6">
            {isSuccess 
              ? 'Cảm ơn bạn đã sử dụng dịch vụ. Lịch hẹn của bạn đã được xác nhận (chờ admin duyệt).'
              : message || 'Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại.'}
          </p>

          {orderId && (
            <p className="text-xs text-gray-400 mb-6">
              Mã giao dịch: {orderId}
            </p>
          )}

          {updating && (
            <div className="mb-4 flex justify-center">
              <Loader2 size={20} className="animate-spin text-amber-600" />
              <span className="ml-2 text-xs text-amber-600">Đang cập nhật trạng thái...</span>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/')}
              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition flex items-center justify-center gap-2"
            >
              <Home size={18} />
              Về trang chủ
            </button>

            {isSuccess ? (
              <button
                onClick={() => navigate('/my-bookings')}
                className="flex-1 bg-amber-600 text-white py-3 rounded-xl font-medium hover:bg-amber-700 transition flex items-center justify-center gap-2"
              >
                <Calendar size={18} />
                Xem lịch hẹn
              </button>
            ) : (
              <button
                onClick={handleRetry}
                className="flex-1 bg-amber-600 text-white py-3 rounded-xl font-medium hover:bg-amber-700 transition flex items-center justify-center gap-2"
              >
                <RefreshCw size={18} />
                Thử lại
              </button>
            )}
          </div>

          {!isSuccess && (
            <button
              onClick={() => navigate('/booking')}
              className="w-full mt-3 text-gray-500 text-sm hover:text-amber-600 transition flex items-center justify-center gap-1"
            >
              Hoặc đặt lịch mới
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentResultPage;