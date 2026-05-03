import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { paymentService } from '../services/payment.service';
import { Loader2, CreditCard, ArrowLeft, CheckCircle, Shield, Sparkles, Wallet, Building2, QrCode } from 'lucide-react';
import { toast } from 'react-hot-toast';

const PaymentPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { bookingId } = useParams();
  const [creatingPayment, setCreatingPayment] = useState(false);
  const [processingCallback, setProcessingCallback] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  
  const queryParams = new URLSearchParams(location.search);
  const urlBookingId = queryParams.get('booking_id');
  const finalBookingId = bookingId || urlBookingId;
  
  const booking = location.state?.booking;
  const invoice = location.state?.invoice;
  const amount = location.state?.amount || invoice?.thanh_tien || 0;
  const [paymentMethod, setPaymentMethod] = useState<string>("CASH");

  // Xử lý callback từ MoMo
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const resultCode = urlParams.get('resultCode');
    const status = urlParams.get('status');
    
    if ((resultCode === '0' || status === 'success') && !processingCallback) {
      setProcessingCallback(true);
      toast.success('Thanh toán thành công! Đang cập nhật...');
      
      if (finalBookingId) {
        setTimeout(() => navigate('/my-bookings'), 1500);
      } else {
        setTimeout(() => navigate('/'), 1500);
      }
    } else if (resultCode !== '0' && resultCode !== null) {
      toast.error('Thanh toán thất bại. Vui lòng thử lại.');
      setProcessingCallback(false);
    }
  }, [location.search, navigate, finalBookingId, processingCallback]);

  useEffect(() => {
    if (!finalBookingId) {
      toast.error('Không tìm thấy thông tin đặt lịch');
      navigate('/booking');
    }
  }, [finalBookingId, navigate]);

  const handleMomoPayment = async () => {
    if (!finalBookingId) return;
    setSelectedMethod('momo');
    setCreatingPayment(true);
    try {
      const response = await paymentService.createMomoPayment(Number(finalBookingId));
      if (response.success && response.payUrl) {
        window.location.href = response.payUrl;
      } else {
        toast.error(response.message || 'Tạo thanh toán thất bại');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setCreatingPayment(false);
    }
  };

  const handleCardPayment = async () => {
    if (!finalBookingId) return;
    setSelectedMethod('card');
    setCreatingPayment(true);
    try {
      const response = await paymentService.createCardPayment(Number(finalBookingId));
      if (response.success && response.payUrl) {
        window.location.href = response.payUrl;
      } else {
        toast.error(response.message || 'Tạo thanh toán thất bại');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setCreatingPayment(false);
    }
  };

  const handleCashPayment = async () => {
    if (!finalBookingId) return;
    setSelectedMethod('cash');
    setCreatingPayment(true);
    try {
      const response = await paymentService.processCashPayment(Number(finalBookingId));
      if (response.success) {
        toast.success('Đặt lịch thành công! Vui lòng đến đúng giờ.');
        navigate('/my-bookings');
      } else {
        toast.error(response.message || 'Thanh toán thất bại');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setCreatingPayment(false);
    }
  };

  const handleBack = () => navigate(-1);

  const paymentMethods = [
    {
      id: 'cash',
      name: 'Tiền mặt',
      description: 'Thanh toán tại quầy khi đến',
      icon: '💵',
      color: 'green',
      bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50',
      borderColor: 'border-green-200',
      hoverBorder: 'group-hover:border-green-400',
      textColor: 'text-green-600',
      handler: handleCashPayment
    },
    {
      id: 'momo',
      name: 'Ví MoMo',
      description: 'Quét mã QR thanh toán nhanh',
      icon: '🟣',
      color: 'purple',
      bgColor: 'bg-gradient-to-br from-purple-50 to-fuchsia-50',
      borderColor: 'border-purple-200',
      hoverBorder: 'group-hover:border-purple-400',
      textColor: 'text-purple-600',
      handler: handleMomoPayment
    },
    {
      id: 'card',
      name: 'Thẻ ATM / Visa',
      description: 'Thanh toán qua thẻ nội địa',
      icon: '💳',
      color: 'blue',
      bgColor: 'bg-gradient-to-br from-blue-50 to-indigo-50',
      borderColor: 'border-blue-200',
      hoverBorder: 'group-hover:border-blue-400',
      textColor: 'text-blue-600',
      handler: handleCardPayment
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-white to-amber-50/30 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <button 
          onClick={handleBack} 
          className="group flex items-center gap-2 text-gray-500 hover:text-amber-600 mb-6 transition-all duration-300"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Quay lại</span>
        </button>

        {/* Header với hiệu ứng gradient */}
        <div className="relative overflow-hidden bg-gradient-to-r from-amber-600 via-amber-500 to-orange-600 rounded-2xl shadow-xl mb-6">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-white/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-amber-400/20 rounded-full blur-3xl"></div>
          
          <div className="relative px-6 py-8 text-center">
            <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm shadow-lg">
              <CreditCard size={36} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">Thanh toán đơn hàng</h1>
            <p className="text-amber-100 text-sm">Chọn phương thức thanh toán phù hợp</p>
          </div>
        </div>

        {/* Thông tin đơn hàng */}
        <div className="bg-white rounded-2xl shadow-md p-5 mb-6 border border-gray-100">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                <Sparkles size={14} className="text-amber-600" />
              </div>
              <span className="text-sm font-medium text-gray-600">Thông tin đơn hàng</span>
            </div>
            {booking?.ma_lich_hen && (
              <span className="text-xs text-gray-400 font-mono">#{booking.ma_lich_hen}</span>
            )}
          </div>
          
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-400 mb-1">Tổng số tiền</p>
              <p className="text-3xl font-bold text-amber-600">{Number(amount).toLocaleString()}đ</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 mb-1">Phương thức</p>
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <Shield size={12} className="text-green-500" />
                <span>Bảo mật thanh toán</span>
              </div>
            </div>
          </div>
        </div>

        {/* Danh sách phương thức thanh toán */}
        <div className="space-y-4">
          {paymentMethods.map((method) => (
            <button
              key={method.id}
              onClick={method.handler}
              disabled={creatingPayment}
              className={`group w-full flex items-center justify-between p-5 rounded-2xl border-2 transition-all duration-300 ${method.bgColor} ${method.borderColor} ${method.hoverBorder} hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-3xl bg-white shadow-sm`}>
                  {method.icon === '💵' && '💵'}
                  {method.icon === '🟣' && <QrCode size={28} className="text-purple-500" />}
                  {method.icon === '💳' && <CreditCard size={28} className="text-blue-500" />}
                </div>
                <div className="text-left">
                  <p className="font-semibold text-gray-800 group-hover:text-amber-700 transition">
                    {method.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{method.description}</p>
                </div>
              </div>
              <div className={`${method.textColor} group-hover:translate-x-1 transition-transform duration-300`}>
                {creatingPayment && selectedMethod === method.id ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <span className="text-lg">→</span>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Loading overlay */}
        {creatingPayment && (
          <div className="mt-6 flex justify-center items-center gap-3 py-4">
            <Loader2 size={24} className="animate-spin text-amber-600" />
            <span className="text-gray-500 text-sm">Đang xử lý thanh toán...</span>
          </div>
        )}

        {/* Hướng dẫn thanh toán Thẻ ATM
        <div className="mt-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
          <div className="flex items-center gap-2 mb-3">
            <Building2 size={18} className="text-blue-600" />
            <p className="text-sm font-semibold text-blue-800">💳 Hướng dẫn thanh toán Thẻ ATM (Môi trường test)</p>
          </div>
          <ol className="text-xs text-blue-700 space-y-1 list-decimal list-inside ml-2">
            <li>Sau khi chuyển sang MoMo, <strong>chọn "Thanh toán bằng thẻ ATM"</strong></li>
            <li>Nhập thông tin thẻ test:</li>
          </ol>
          <div className="mt-3 bg-white rounded-xl p-4 text-xs font-mono space-y-1.5 shadow-sm">
            <p>• Số thẻ: <span className="font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded">9704 0000 0000 0018</span></p>
            <p>• Tên chủ thẻ: <span className="font-bold text-blue-800">NGUYEN VAN A</span></p>
            <p>• Ngày hết hạn: <span className="font-bold text-blue-800">03/07</span></p>
            <p>• OTP: <span className="font-bold text-blue-800">000000</span></p>
          </div>
          <p className="text-xs text-blue-600 mt-3 italic flex items-center gap-1">
            <Shield size={12} /> Đây là thông tin thẻ test của MoMo dành cho môi trường thử nghiệm
          </p>
        </div> */}

        {/* Trust badge */}
        <div className="mt-6 text-center">
          <div className="flex justify-center gap-4">
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <CheckCircle size={12} className="text-green-500" />
              <span>Thanh toán an toàn</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Shield size={12} className="text-green-500" />
              <span>Bảo mật thông tin</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Wallet size={12} className="text-green-500" />
              <span>Nhiều phương thức</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;