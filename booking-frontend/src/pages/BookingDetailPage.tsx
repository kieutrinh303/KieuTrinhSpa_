// src/pages/BookingDetailPage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingService } from '../services/booking.service';
import { reviewService } from '../services/review.service';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { 
  Calendar, MapPin, User, Clock, Phone, Star, FileText, 
  ArrowLeft, CheckCircle, XCircle, AlertCircle, Sparkles, 
  Flower2, DollarSign, Image, Upload, X
} from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface ThanhToanType {
  id?: number;
  phuong_thuc: string;
  trang_thai: string;
  so_tien: number;
}

interface HoaDonType {
  tong_tien: number;
  giam_gia: number;
  thanh_tien: number;
  trang_thai?: string;
  thanhtoan?: ThanhToanType;
}

interface BookingDetailType {
  id: number;
  ma_lich_hen: string;
  trang_thai: string;
  ngay: string;
  gio_bat_dau: string;
  gio_ket_thuc: string;
  ghi_chu?: string;
  dichvu?: { ten_dich_vu: string; gia: number; thoi_gian: number };
  chinhanh?: { ten_chi_nhanh: string; dia_chi: string; sdt?: string };
  nhanvien?: { ho_ten: string; sdt?: string };
  hoadon?: HoaDonType;
  danhgia?: { so_sao: number; noi_dung: string; hinh_anh?: string } | null;
}

const BookingDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [booking, setBooking] = useState<BookingDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [reviewData, setReviewData] = useState({ so_sao: 5, noi_dung: '' });
  const [processing, setProcessing] = useState(false);
  const [payment, setPayment] = useState<ThanhToanType | null>(null);
  const [reviewImages, setReviewImages] = useState<File[]>([]);
  const [reviewImageUrls, setReviewImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadBooking();
  }, [id]);

  const loadBooking = async () => {
    try {
      const res = await bookingService.getById(Number(id));
      setBooking(res.data);
      if (res.data?.hoadon?.thanhtoan) {
        setPayment(res.data.hoadon.thanhtoan);
      }
    } catch (error) {
      console.error('Load booking error:', error);
      toast.error('Không thể tải thông tin lịch hẹn');
      navigate('/my-bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setShowCancelConfirm(false);
    try {
      const res = await bookingService.cancel(Number(id));
      toast.success(res.message || 'Hủy lịch hẹn thành công!');
      loadBooking();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Hủy lịch hẹn thất bại');
    }
  };

  const handleChangeBooking = () => {
    toast.error('Tính năng đang phát triển. Vui lòng liên hệ hotline để được hỗ trợ!');
  };

  const handleConfirmCash = async () => {
    if (!payment?.id) return;
    if (!window.confirm('Xác nhận đã thu tiền mặt từ khách hàng?')) return;
    setProcessing(true);
    try {
      const res = await api.put(`/payments/${payment.id}/confirm-cash`);
      if (res.data.success) {
        toast.success('Đã xác nhận thanh toán!');
        loadBooking();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Lỗi xác nhận thanh toán');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <AlertCircle size={18} className="text-amber-600" />;
      case 'CONFIRMED': return <CheckCircle size={18} className="text-blue-600" />;
      case 'COMPLETED': return <Sparkles size={18} className="text-green-600" />;
      case 'CANCELLED': return <XCircle size={18} className="text-red-600" />;
      default: return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING': return 'Chờ xác nhận';
      case 'CONFIRMED': return 'Đã xác nhận';
      case 'COMPLETED': return 'Hoàn thành';
      case 'CANCELLED': return 'Đã hủy';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'CONFIRMED': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'COMPLETED': return 'bg-green-50 text-green-700 border-green-200';
      case 'CANCELLED': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  // Xử lý chọn file ảnh
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => file.type.startsWith('image/'));
    if (reviewImages.length + validFiles.length > 3) {
      toast.error('Chỉ được chọn tối đa 3 ảnh');
      return;
    }
    setReviewImages(prev => [...prev, ...validFiles]);
    const newUrls = validFiles.map(file => URL.createObjectURL(file));
    setReviewImageUrls(prev => [...prev, ...newUrls]);
  };

  const removeImage = (index: number) => {
    setReviewImages(prev => prev.filter((_, i) => i !== index));
    URL.revokeObjectURL(reviewImageUrls[index]);
    setReviewImageUrls(prev => prev.filter((_, i) => i !== index));
  };

  // Gửi đánh giá kèm upload ảnh
  const handleReview = async () => {
    if (reviewData.noi_dung.trim() === '') {
      toast.error('Vui lòng nhập nội dung đánh giá');
      return;
    }
    setUploading(true);
    let uploadedUrls: string[] = [];
    try {
      // Upload từng ảnh
      for (const file of reviewImages) {
        const formData = new FormData();
        formData.append('image', file);
        const uploadRes = await api.post('/upload/review', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (uploadRes.data.success) {
          uploadedUrls.push(uploadRes.data.url);
        }
      }
      await reviewService.create({
        lich_hen_id: Number(id),
        so_sao: reviewData.so_sao,
        noi_dung: reviewData.noi_dung,
        hinh_anh: uploadedUrls.join(',')
      });
      toast.success('Cảm ơn bạn đã đánh giá!');
      setShowReviewModal(false);
      setReviewData({ so_sao: 5, noi_dung: '' });
      setReviewImages([]);
      setReviewImageUrls([]);
      loadBooking();
    } catch (error) {
      console.error('Review error:', error);
      toast.error('Đánh giá thất bại');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  if (!booking) return null;

  const hasReview = booking.danhgia && booking.danhgia.so_sao;

  return (
    <div className="bg-gradient-to-br from-stone-50 via-white to-amber-50/30 min-h-screen py-12">
      <div className="container-custom max-w-4xl mx-auto px-4">
        <button
          onClick={() => navigate('/my-bookings')}
          className="group flex items-center gap-2 text-gray-500 hover:text-amber-600 mb-6 transition"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition" />
          <span>Quay lại danh sách</span>
        </button>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
          {/* Header */}
          <div className="bg-gradient-to-r from-stone-800 to-stone-700 px-6 py-5">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Flower2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white mb-1">Chi tiết lịch hẹn</h1>
                  <p className="text-white/70 text-sm">Mã: {booking.ma_lich_hen}</p>
                </div>
              </div>
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border ${getStatusColor(booking.trang_thai)} self-start`}>
                {getStatusIcon(booking.trang_thai)}
                {getStatusText(booking.trang_thai)}
              </div>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            {/* Service */}
            <div className="bg-stone-50 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Sparkles size={16} className="text-amber-600" />
                </div>
                <h2 className="font-semibold text-stone-800">Thông tin dịch vụ</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wide">Tên dịch vụ</p>
                  <p className="font-medium text-stone-800 mt-1">{booking.dichvu?.ten_dich_vu}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wide">Giá</p>
                  <p className="font-bold text-amber-600 text-lg mt-1">
                    {booking.dichvu?.gia?.toLocaleString()}đ
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wide">Thời gian</p>
                  <p className="font-medium text-stone-800 mt-1">{booking.dichvu?.thoi_gian} phút</p>
                </div>
              </div>
            </div>

            {/* Branch */}
            <div className="bg-stone-50 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                  <MapPin size={16} className="text-amber-600" />
                </div>
                <h2 className="font-semibold text-stone-800">Chi nhánh</h2>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-stone-800">{booking.chinhanh?.ten_chi_nhanh}</p>
                <p className="text-gray-600 flex items-start gap-2 text-sm">
                  <MapPin size={14} className="mt-0.5 flex-shrink-0" />
                  {booking.chinhanh?.dia_chi}
                </p>
                {booking.chinhanh?.sdt && (
                  <p className="text-gray-600 flex items-center gap-2 text-sm">
                    <Phone size={14} />
                    {booking.chinhanh?.sdt}
                  </p>
                )}
              </div>
            </div>

            {/* Time */}
            <div className="bg-stone-50 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Calendar size={16} className="text-amber-600" />
                </div>
                <h2 className="font-semibold text-stone-800">Thời gian</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Calendar size={18} className="text-amber-500" />
                  <div>
                    <p className="text-gray-500 text-xs">Ngày</p>
                    <p className="font-medium">
                      {format(new Date(booking.ngay), 'EEEE, dd/MM/yyyy', { locale: vi })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock size={18} className="text-amber-500" />
                  <div>
                    <p className="text-gray-500 text-xs">Giờ</p>
                    <p className="font-medium">
                      {booking.gio_bat_dau || 'Chưa có'} - {booking.gio_ket_thuc || 'Chưa có'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Staff */}
            <div className="bg-stone-50 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                  <User size={16} className="text-amber-600" />
                </div>
                <h2 className="font-semibold text-stone-800">Nhân viên phục vụ</h2>
              </div>
              {booking.nhanvien ? (
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center">
                    <User size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-stone-800">{booking.nhanvien.ho_ten}</p>
                    {booking.nhanvien.sdt && (
                      <p className="text-gray-500 text-sm flex items-center gap-1">
                        <Phone size={12} /> {booking.nhanvien.sdt}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 italic">Chưa phân công nhân viên</p>
              )}
            </div>

            {/* Payment Info */}
            {booking.hoadon && (
              <div className="bg-green-50 rounded-xl p-5 border border-green-100">
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign size={16} className="text-green-600" />
                  <h2 className="font-semibold text-stone-800">Thông tin thanh toán</h2>
                </div>
                <div className="space-y-2">
                  {booking.hoadon.thanhtoan && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phương thức:</span>
                      <span className="font-medium flex items-center gap-1">
                        {booking.hoadon.thanhtoan.phuong_thuc === 'MOMO' ? '🟣 Ví MoMo' : 
                         booking.hoadon.thanhtoan.phuong_thuc === 'CASH' ? '💵 Tiền mặt' : 
                         booking.hoadon.thanhtoan.phuong_thuc}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tổng tiền:</span>
                    <span className="font-medium">{booking.hoadon.tong_tien?.toLocaleString()}đ</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Giảm giá:</span>
                    <span className="text-red-500">-{booking.hoadon.giam_gia?.toLocaleString()}đ</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="font-semibold">Thành tiền:</span>
                    <span className="text-xl font-bold text-green-600">{booking.hoadon.thanh_tien?.toLocaleString()}đ</span>
                  </div>
                  {booking.hoadon.trang_thai && (
                    <div className="flex justify-between pt-2">
                      <span className="text-gray-600">Trạng thái:</span>
                      <span className={`font-medium ${booking.hoadon.trang_thai === 'PAID' ? 'text-green-600' : 'text-amber-600'}`}>
                        {booking.hoadon.trang_thai === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Note */}
            {booking.ghi_chu && (
              <div className="bg-amber-50 rounded-xl p-5 border border-amber-100">
                <div className="flex items-center gap-2 mb-3">
                  <FileText size={16} className="text-amber-600" />
                  <h2 className="font-semibold text-stone-800">Ghi chú</h2>
                </div>
                <p className="text-gray-700">{booking.ghi_chu}</p>
              </div>
            )}

            {/* Review - conditional render */}
            {hasReview && (
              <div className="bg-green-50 rounded-xl p-5 border border-green-100">
                <div className="flex items-center gap-2 mb-3">
                  <Star size={16} className="text-yellow-500 fill-yellow-500" />
                  <h2 className="font-semibold text-stone-800">Đánh giá của bạn</h2>
                </div>
                <div className="flex items-center gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={18}
                      className={star <= (booking.danhgia?.so_sao || 0) 
                        ? 'text-yellow-500 fill-yellow-500' 
                        : 'text-gray-300'
                      }
                    />
                  ))}
                </div>
                <p className="text-gray-700">{booking.danhgia?.noi_dung}</p>
                {booking.danhgia?.hinh_anh && (
                  <div className="mt-2 flex gap-2">
                    {booking.danhgia.hinh_anh.split(',').map((url, idx) => (
                      <img key={idx} src={url} alt="review" className="w-16 h-16 object-cover rounded-lg" />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              {booking.trang_thai === 'PENDING' && booking.hoadon?.trang_thai !== 'PAID' && (
                <button
                  onClick={() => navigate(`/payment/${booking.id}`, { 
                    state: { booking, invoice: booking.hoadon, amount: booking.hoadon?.thanh_tien }
                  })}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 rounded-xl font-medium hover:shadow-lg transition"
                >
                  💳 Thanh toán ngay
                </button>
              )}

              {(user?.role === 'ADMIN' || user?.role === 'NHAN_VIEN') && 
               payment?.phuong_thuc === 'CASH' && 
               payment?.trang_thai !== 'SUCCESS' && (
                <button
                  onClick={handleConfirmCash}
                  disabled={processing}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition disabled:opacity-50"
                >
                  {processing ? 'Đang xử lý...' : '✅ Xác nhận đã thanh toán'}
                </button>
              )}
              
              {(booking.trang_thai === 'PENDING' || booking.trang_thai === 'CONFIRMED') && (
                <>
                  <button
                    onClick={() => setShowCancelConfirm(true)}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-medium transition shadow-sm"
                  >
                    Hủy lịch hẹn
                  </button>
                  {booking.trang_thai === 'PENDING' && (
                    <button
                      onClick={handleChangeBooking}
                      className="flex-1 bg-gray-200 text-gray-600 py-3 rounded-xl font-medium hover:bg-gray-300 transition"
                    >
                      Đổi lịch
                    </button>
                  )}
                </>
              )}
              
              {booking.trang_thai === 'CONFIRMED' && booking.hoadon?.trang_thai === 'PAID' && (
                <div className="text-center py-3 text-gray-500 italic bg-blue-50 rounded-xl">
                  📅 Lịch hẹn đã được xác nhận. Vui lòng đến đúng giờ!
                </div>
              )}
              
              {booking.trang_thai === 'COMPLETED' && !booking.danhgia && (
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-300"
                >
                  📝 Đánh giá dịch vụ
                </button>
              )}
              
              {booking.trang_thai === 'CANCELLED' && (
                <div className="text-center py-3 text-gray-500 italic bg-red-50 rounded-xl">
                  ❌ Lịch hẹn đã bị hủy
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <XCircle size={28} className="text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-stone-800">Xác nhận hủy lịch</h3>
              <p className="text-gray-500 text-sm mt-2">
                Bạn có chắc chắn muốn hủy lịch hẹn này?<br />
                Hành động này không thể hoàn tác.
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={handleCancel} className="flex-1 bg-red-600 text-white py-3 rounded-xl font-medium hover:bg-red-700 transition">
                Xác nhận hủy
              </button>
              <button onClick={() => setShowCancelConfirm(false)} className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-medium hover:bg-gray-200 transition">
                Quay lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal with image upload */}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Star size={28} className="text-amber-600 fill-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-stone-800">Đánh giá dịch vụ</h3>
              <p className="text-gray-500 text-sm mt-1">Chia sẻ trải nghiệm của bạn</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2 text-center">Số sao</label>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setReviewData({ ...reviewData, so_sao: star })}
                    className="transition hover:scale-110"
                  >
                    <Star
                      size={36}
                      className={star <= reviewData.so_sao 
                        ? 'text-yellow-500 fill-yellow-500' 
                        : 'text-gray-300'
                      }
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Nhận xét</label>
              <textarea
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                rows={4}
                value={reviewData.noi_dung}
                onChange={(e) => setReviewData({ ...reviewData, noi_dung: e.target.value })}
                placeholder="Chia sẻ trải nghiệm của bạn về dịch vụ..."
              />
            </div>

            {/* Upload ảnh */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Hình ảnh (tối đa 3 ảnh)</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {reviewImageUrls.map((url, idx) => (
                  <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                    <img src={url} alt="review" className="w-full h-full object-cover" />
                    <button
                      onClick={() => removeImage(idx)}
                      className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-0.5"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                {reviewImages.length < 3 && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 hover:border-amber-400 hover:text-amber-500 transition"
                  >
                    <Upload size={24} />
                    <span className="text-xs mt-1">Tải ảnh</span>
                  </button>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageSelect}
                />
              </div>
              <p className="text-xs text-gray-400">Chọn ảnh từ máy tính (JPEG, PNG, tối đa 5MB mỗi ảnh)</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleReview}
                disabled={uploading}
                className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 rounded-xl font-medium hover:shadow-lg transition disabled:opacity-50"
              >
                {uploading ? 'Đang xử lý...' : 'Gửi đánh giá'}
              </button>
              <button
                onClick={() => setShowReviewModal(false)}
                className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-medium hover:bg-gray-200 transition"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingDetailPage;