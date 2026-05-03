// src/pages/staff/Bookings.tsx
import React, { useState, useEffect } from 'react';
import { staffService } from '../../services/staff.service';
import { toast } from 'react-hot-toast';
import { 
  Search, 
  Calendar, 
  User, 
  Scissors, 
  Clock, 
  Filter,
  Phone,
  MapPin,
  CheckCircle,
  XCircle,
  Play
} from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const StaffBookings: React.FC = () => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const res = await staffService.getMySchedule();
      setBookings(res.data || []);
    } catch (error) {
      console.error('Load bookings error:', error);
      toast.error('Không thể tải danh sách lịch hẹn');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId: number, status: string) => {
    try {
      await staffService.updateBookingStatus(bookingId, status);
      const statusText = status === 'IN_PROGRESS' ? 'đang thực hiện' : 
                         status === 'COMPLETED' ? 'hoàn thành' : 
                         status === 'CANCELLED' ? 'đã hủy' : 'đã xác nhận';
      toast.success(`Đã cập nhật trạng thái thành "${statusText}"`);
      loadBookings();
    } catch (error) {
      toast.error('Cập nhật thất bại');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'IN_PROGRESS': return 'bg-purple-100 text-purple-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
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

  const filteredBookings = bookings.filter((booking: any) => {
    const matchesSearch = 
      booking.khachhang?.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.khachhang?.sdt?.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || booking.trang_thai === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header - KHÔNG CÓ NÚT TẠO LỊCH */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Lịch làm việc của tôi</h1>
        <p className="text-gray-500 text-sm mt-1">Xem và xử lý lịch hẹn được phân công</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên khách hàng hoặc số điện thoại..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <select
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="PENDING">Chờ xác nhận</option>
              <option value="CONFIRMED">Đã xác nhận</option>
              <option value="IN_PROGRESS">Đang thực hiện</option>
              <option value="COMPLETED">Hoàn thành</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Không có lịch hẹn nào</p>
          </div>
        ) : (
          filteredBookings.map((booking: any) => (
            <div key={booking.id} className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    <User size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-stone-800">{booking.khachhang?.ho_ten}</h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Phone size={14} />
                        {booking.khachhang?.sdt || 'Chưa có SĐT'}
                      </span>
                    </div>
                  </div>
                </div>

                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.trang_thai)}`}>
                  {getStatusText(booking.trang_thai)}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-3 border-t">
                <div className="flex items-center gap-2 text-gray-600">
                  <Scissors size={16} className="text-amber-500" />
                  <span className="text-sm">{booking.dichvu?.ten_dich_vu}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar size={16} className="text-amber-500" />
                  <span className="text-sm">{format(new Date(booking.ngay), 'dd/MM/yyyy')}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock size={16} className="text-amber-500" />
                  <span className="text-sm">{booking.gio_bat_dau} - {booking.gio_ket_thuc}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin size={16} className="text-amber-500" />
                  <span className="text-sm">{booking.chinhanh?.ten_chi_nhanh}</span>
                </div>
              </div>

              {booking.ghi_chu && (
                <div className="mt-3 p-3 bg-stone-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium text-amber-600">📝 Ghi chú:</span> {booking.ghi_chu}
                  </p>
                </div>
              )}

              {/* Action Buttons - CHỈ XỬ LÝ, KHÔNG TẠO MỚI */}
              <div className="mt-4 pt-3 border-t flex flex-wrap gap-2">
                {booking.trang_thai === 'CONFIRMED' && (
                  <button
                    onClick={() => handleUpdateStatus(booking.id, 'IN_PROGRESS')}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm flex items-center gap-1"
                  >
                    <Play size={14} /> Bắt đầu
                  </button>
                )}
                {booking.trang_thai === 'IN_PROGRESS' && (
                  <button
                    onClick={() => handleUpdateStatus(booking.id, 'COMPLETED')}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm flex items-center gap-1"
                  >
                    <CheckCircle size={14} /> Hoàn thành
                  </button>
                )}
                {(booking.trang_thai === 'PENDING' || booking.trang_thai === 'CONFIRMED') && (
                  <button
                    onClick={() => {
                      if (window.confirm('Bạn có chắc muốn hủy lịch hẹn này?')) {
                        handleUpdateStatus(booking.id, 'CANCELLED');
                      }
                    }}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm flex items-center gap-1"
                  >
                    <XCircle size={14} /> Hủy lịch
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StaffBookings;