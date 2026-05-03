// src/pages/staff/BookingDetail.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { staffService } from '../../services/staff.service';
import { toast } from 'react-hot-toast';
import { 
  Calendar, Clock, User, Scissors, MapPin, 
  Phone, FileText, CheckCircle, XCircle, 
  AlertCircle, Sparkles, Play, ArrowLeft 
} from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import api from '../../services/api';

const StaffBookingDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadBookingDetail();
    }
  }, [id]);

  const loadBookingDetail = async () => {
    try {
      // Gọi API lấy chi tiết lịch hẹn
      const res = await api.get(`/bookings/${id}`);
      setBooking(res.data?.data);
    } catch (error) {
      console.error('Load booking detail error:', error);
      toast.error('Không thể tải thông tin lịch hẹn');
      navigate('/staff');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (status: string) => {
    try {
      await staffService.updateBookingStatus(Number(id), status);
      const statusText = status === 'IN_PROGRESS' ? 'đang thực hiện' : 
                         status === 'COMPLETED' ? 'hoàn thành' : 
                         status === 'CANCELLED' ? 'đã hủy' : 'đã cập nhật';
      toast.success(`Đã cập nhật trạng thái thành "${statusText}"`);
      loadBookingDetail();
    } catch (error) {
      toast.error('Cập nhật thất bại');
    }
  };

  const handleCheckIn = async () => {
    try {
      await api.put(`/bookings/${id}/check-in`);
      toast.success('✅ Đã xác nhận khách đến, bắt đầu thực hiện dịch vụ');
      loadBookingDetail();
    } catch (error) {
      toast.error('Check-in thất bại');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <AlertCircle size={20} className="text-amber-600" />;
      case 'CONFIRMED': return <Clock size={20} className="text-blue-600" />;
      case 'IN_PROGRESS': return <Play size={20} className="text-purple-600" />;
      case 'COMPLETED': return <CheckCircle size={20} className="text-green-600" />;
      case 'CANCELLED': return <XCircle size={20} className="text-red-600" />;
      default: return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING': return 'Chờ xác nhận';
      case 'CONFIRMED': return 'Đã xác nhận';
      case 'IN_PROGRESS': return 'Đang thực hiện';
      case 'COMPLETED': return 'Hoàn thành';
      case 'CANCELLED': return 'Đã hủy';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'IN_PROGRESS': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'COMPLETED': return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELLED': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Không tìm thấy lịch hẹn</p>
        <button onClick={() => navigate('/staff')} className="mt-4 text-amber-600">
          Quay lại
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-stone-50 via-white to-amber-50/30 min-h-screen py-8">
      <div className="container-custom max-w-4xl mx-auto">
        {/* Nút quay lại */}
        <button
          onClick={() => navigate('/staff')}
          className="group flex items-center gap-2 text-gray-500 hover:text-amber-600 mb-6 transition"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition" />
          <span>Quay lại danh sách</span>
        </button>

        {/* Chi tiết lịch hẹn */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-stone-800 to-stone-700 px-6 py-5">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-xl font-bold text-white">Chi tiết lịch hẹn</h1>
                <p className="text-white/70 text-sm mt-1">Mã: {booking.ma_lich_hen}</p>
              </div>
              <div className={`px-4 py-2 rounded-xl text-sm font-medium border flex items-center gap-2 ${getStatusColor(booking.trang_thai)}`}>
                {getStatusIcon(booking.trang_thai)}
                {getStatusText(booking.trang_thai)}
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Thông tin khách hàng */}
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                <User size={20} className="text-amber-600" />
                Thông tin khách hàng
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Họ tên</p>
                  <p className="font-medium text-stone-800">{booking.khachhang?.ho_ten || 'Chưa có'}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Số điện thoại</p>
                  <p className="font-medium text-stone-800 flex items-center gap-2">
                    <Phone size={14} className="text-gray-400" />
                    {booking.khachhang?.sdt || 'Chưa có'}
                  </p>
                </div>
              </div>
            </div>

            {/* Thông tin dịch vụ */}
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                <Scissors size={20} className="text-amber-600" />
                Thông tin dịch vụ
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Tên dịch vụ</p>
                  <p className="font-medium text-stone-800">{booking.dichvu?.ten_dich_vu}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Thời lượng</p>
                  <p className="font-medium text-stone-800">{booking.dichvu?.thoi_gian} phút</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Giá</p>
                  <p className="font-semibold text-amber-600">{booking.dichvu?.gia?.toLocaleString()}đ</p>
                </div>
              </div>
            </div>

            {/* Thời gian */}
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                <Calendar size={20} className="text-amber-600" />
                Thời gian
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Ngày</p>
                  <p className="font-medium text-stone-800">
                    {booking.ngay ? format(new Date(booking.ngay), 'EEEE, dd/MM/yyyy', { locale: vi }) : 'Chưa có'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Giờ</p>
                  <p className="font-medium text-stone-800">
                    {booking.gio_bat_dau} - {booking.gio_ket_thuc}
                  </p>
                </div>
              </div>
            </div>

            {/* Chi nhánh */}
            <div className="border-b pb-4">
              <h2 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                <MapPin size={20} className="text-amber-600" />
                Chi nhánh
              </h2>
              <div>
                <p className="font-medium text-stone-800">{booking.chinhanh?.ten_chi_nhanh}</p>
                <p className="text-sm text-gray-500 mt-1">{booking.chinhanh?.dia_chi}</p>
              </div>
            </div>

            {/* Ghi chú */}
            {booking.ghi_chu && (
              <div className="border-b pb-4">
                <h2 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                  <FileText size={20} className="text-amber-600" />
                  Ghi chú
                </h2>
                <p className="text-gray-600 bg-stone-50 p-3 rounded-lg">{booking.ghi_chu}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-4">
              {booking.trang_thai === 'CONFIRMED' && (
                <button
                  onClick={handleCheckIn}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  🎯 Check-in (Bắt đầu)
                </button>
              )}
              {booking.trang_thai === 'IN_PROGRESS' && (
                <button
                  onClick={() => updateStatus('COMPLETED')}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  ✅ Hoàn thành
                </button>
              )}
              {(booking.trang_thai === 'PENDING' || booking.trang_thai === 'CONFIRMED') && (
                <button
                  onClick={() => {
                    if (window.confirm('Bạn có chắc muốn hủy lịch hẹn này?')) {
                      updateStatus('CANCELLED');
                    }
                  }}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  ❌ Hủy lịch
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffBookingDetail;