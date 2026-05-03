import React, { useState, useEffect } from 'react';
import { staffService } from '../../services/staff.service';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Calendar, Clock, User, CheckCircle, XCircle, AlertCircle, Sparkles, Play, Award, Filter, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const StaffDashboard: React.FC = () => {
  const { user } = useAuth();
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [stats, setStats] = useState({ pending: 0, in_progress: 0, completed: 0, total_points: 0 });

  useEffect(() => { 
    loadMyBookings(); 
  }, [filterDate]);

  const loadMyBookings = async () => {
    setLoading(true);
    try {
      const res = await staffService.getMySchedule(filterDate);
      const bookings = res.data || [];
      setMyBookings(bookings);
      setStats({
        pending: bookings.filter((b: any) => b.trang_thai === 'PENDING' || b.trang_thai === 'CONFIRMED').length,
        in_progress: bookings.filter((b: any) => b.trang_thai === 'IN_PROGRESS').length,
        completed: bookings.filter((b: any) => b.trang_thai === 'COMPLETED').length,
        total_points: bookings.filter((b: any) => b.trang_thai === 'COMPLETED').reduce((s: number, b: any) => s + (b.diem_tich_luy || 0), 0)
      });
    } catch (error) { 
      console.error('Load bookings error:', error);
      toast.error('Không thể tải lịch hẹn'); 
    } finally { 
      setLoading(false); 
    }
  };

  // Cập nhật trạng thái lịch hẹn
  const updateStatus = async (bookingId: number, status: string) => {
    try {
      const res = await staffService.updateBookingStatus(bookingId, status);
      const statusText = status === 'COMPLETED' ? 'hoàn thành' : 
                         status === 'IN_PROGRESS' ? 'đang thực hiện' : 
                         status === 'CANCELLED' ? 'đã hủy' : 'đã cập nhật';
      toast.success(`Đã cập nhật trạng thái thành "${statusText}"`);
      if (status === 'COMPLETED' && res.data?.diem_tich_luy) {
        toast.success(`🎉 +${res.data.diem_tich_luy} điểm thưởng!`);
      }
      loadMyBookings();
    } catch (error) { 
      toast.error('Cập nhật thất bại'); 
    }
  };

  // Check-in khách hàng (chuyển từ CONFIRMED → IN_PROGRESS)
  const handleCheckIn = async (bookingId: number) => {
    try {
      await api.put(`/bookings/${bookingId}/check-in`);
      toast.success('✅ Đã xác nhận khách đến, bắt đầu thực hiện dịch vụ');
      loadMyBookings();
    } catch (error) {
      toast.error('Check-in thất bại');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <AlertCircle size={16} className="text-amber-600" />;
      case 'CONFIRMED': return <Clock size={16} className="text-blue-600" />;
      case 'IN_PROGRESS': return <Play size={16} className="text-purple-600" />;
      case 'COMPLETED': return <CheckCircle size={16} className="text-green-600" />;
      case 'CANCELLED': return <XCircle size={16} className="text-red-600" />;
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

  const filteredBookings = myBookings.filter(b => filterStatus === 'all' || b.trang_thai === filterStatus);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-stone-50 via-white to-amber-50/30 min-h-screen py-8">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-stone-800">
              Xin chào, {user?.info?.ho_ten?.split(' ').pop()}!
            </h1>
            <p className="text-gray-500 mt-1">
              Hôm nay {format(new Date(), 'EEEE, dd/MM/yyyy', { locale: vi })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-amber-100 rounded-full px-4 py-2 flex items-center gap-2">
              <Award size={20} className="text-amber-600" />
              <span className="font-semibold">{stats.total_points} điểm</span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-amber-50 rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
            <p className="text-xs text-amber-600">Chờ xử lý</p>
          </div>
          <div className="bg-purple-50 rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-purple-600">{stats.in_progress}</p>
            <p className="text-xs text-purple-600">Đang thực hiện</p>
          </div>
          <div className="bg-green-50 rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            <p className="text-xs text-green-600">Hoàn thành</p>
          </div>
        </div>

        {/* Bookings List */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-4 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Calendar size={22} /> Lịch làm việc của tôi
            </h2>
            <div className="flex gap-2">
              <input 
                type="date" 
                value={filterDate} 
                onChange={(e) => setFilterDate(e.target.value)} 
                className="px-3 py-1 rounded-lg text-sm" 
              />
              <Filter size={20} className="text-white" />
            </div>
          </div>
          
          <div className="p-6">
            {/* Filter tabs */}
            <div className="flex gap-2 mb-4 pb-2 border-b">
              {['all', 'PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].map(s => (
                <button 
                  key={s} 
                  onClick={() => setFilterStatus(s)} 
                  className={`px-3 py-1 rounded-full text-sm transition ${
                    filterStatus === s 
                      ? 'bg-amber-600 text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {s === 'all' ? 'Tất cả' : getStatusText(s)}
                </button>
              ))}
            </div>

            {filteredBookings.length === 0 ? (
              <div className="text-center py-12">
                <Calendar size={48} className="mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">Không có lịch hẹn trong ngày này</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((booking: any) => (
                  <div key={booking.id} className="border border-gray-100 rounded-xl p-5 transition hover:shadow-md hover:border-amber-200">
                    <div className="flex justify-between items-start mb-4">
                      <Link 
                        to={`/staff/bookings/${booking.id}`}
                        className="flex items-center gap-3 group cursor-pointer flex-1"
                      >
                        <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                          <User size={22} className="text-amber-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-stone-800 group-hover:text-amber-600 transition">
                            {booking.khachhang?.ho_ten}
                          </h3>
                          <p className="text-gray-500 text-sm">{booking.dichvu?.ten_dich_vu}</p>
                        </div>
                      </Link>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1.5 rounded-xl text-sm font-medium border flex items-center gap-1 ${
                          booking.trang_thai === 'PENDING' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          booking.trang_thai === 'CONFIRMED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          booking.trang_thai === 'IN_PROGRESS' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                          booking.trang_thai === 'COMPLETED' ? 'bg-green-50 text-green-700 border-green-200' :
                          'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          {getStatusIcon(booking.trang_thai)}{getStatusText(booking.trang_thai)}
                        </span>
                        {/* Nút xem chi tiết */}
                        <Link
                          to={`/staff/bookings/${booking.id}`}
                          className="p-2 text-gray-400 hover:text-amber-600 transition"
                          title="Xem chi tiết"
                        >
                          <Eye size={18} />
                        </Link>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 py-3 border-t border-b border-gray-50">
                      <div className="flex items-center gap-2">
                        <Clock size={16} className="text-amber-500" />
                        <span className="text-sm">{booking.gio_bat_dau} - {booking.gio_ket_thuc}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User size={16} className="text-amber-500" />
                        <span className="text-sm">{booking.khachhang?.sdt || 'Chưa có SĐT'}</span>
                      </div>
                    </div>

                    {/* Ghi chú nếu có */}
                    {booking.ghi_chu && (
                      <div className="mt-3 p-2 bg-amber-50 rounded-lg text-sm text-amber-700">
                        📝 Ghi chú: {booking.ghi_chu}
                      </div>
                    )}

                    {/* Action Buttons - CHỈ XỬ LÝ, KHÔNG TẠO MỚI */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {/* Check-in - Chỉ hiển thị khi lịch đã xác nhận */}
                      {booking.trang_thai === 'CONFIRMED' && (
                        <button 
                          onClick={() => handleCheckIn(booking.id)} 
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm flex items-center gap-1 hover:bg-blue-700 transition"
                        >
                          <CheckCircle size={16} /> Check-in (Bắt đầu)
                        </button>
                      )}
                      
                      {/* Hoàn thành - Chỉ hiển thị khi lịch đang thực hiện */}
                      {booking.trang_thai === 'IN_PROGRESS' && (
                        <button 
                          onClick={() => updateStatus(booking.id, 'COMPLETED')} 
                          className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm flex items-center gap-1 hover:bg-green-700 transition"
                        >
                          <CheckCircle size={16} /> Hoàn thành
                        </button>
                      )}
                      
                      {/* Hủy lịch - Chỉ hiển thị khi chưa bắt đầu */}
                      {(booking.trang_thai === 'PENDING' || booking.trang_thai === 'CONFIRMED') && (
                        <button 
                          onClick={() => {
                            if (window.confirm('Bạn có chắc muốn hủy lịch hẹn này?')) {
                              updateStatus(booking.id, 'CANCELLED');
                            }
                          }} 
                          className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm flex items-center gap-1 hover:bg-red-700 transition"
                        >
                          <XCircle size={16} /> Hủy lịch
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;