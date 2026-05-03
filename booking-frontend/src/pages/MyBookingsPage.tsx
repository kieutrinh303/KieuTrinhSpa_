import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingService } from '../services/booking.service';
import { Calendar, MapPin, User, Clock, ChevronRight, CalendarDays, CheckCircle, XCircle, AlertCircle, Sparkles, Filter, Trash2, Package } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import InvoiceModal from '../components/InvoiceModal';

interface BookingType {
  id: number;
  ma_lich_hen: string;
  trang_thai: string;
  ngay: string;
  gio_bat_dau: string;
  gio_ket_thuc: string;
  ghi_chu?: string;
  group_id?: string | null;
  dichvu?: { ten_dich_vu: string; gia: number; thoi_gian?: number };
  chinhanh?: { ten_chi_nhanh: string; dia_chi?: string };
  nhanvien?: { ho_ten: string };
}

interface GroupedBooking {
  groupId: string;
  bookings: BookingType[];
  isGroup: boolean;
}

const MyBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [groupedBookings, setGroupedBookings] = useState<GroupedBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null);

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    groupBookingsByGroupId();
  }, [bookings, filter, filterDate]);

  const loadBookings = async () => {
    try {
      const res = await bookingService.getMyBookings();
      setBookings(res.data || []);
    } catch (error) {
      console.error('Load bookings error:', error);
      toast.error('Không thể tải lịch hẹn');
    } finally {
      setLoading(false);
    }
  };

  const groupBookingsByGroupId = () => {
    let filtered = [...bookings];
    if (filter !== 'all') {
      filtered = filtered.filter(b => b.trang_thai === filter);
    }
    if (filterDate) {
      filtered = filtered.filter(b => format(new Date(b.ngay), 'yyyy-MM-dd') === filterDate);
    }

    const groups: { [key: string]: BookingType[] } = {};
    filtered.forEach(booking => {
      const key = booking.group_id && booking.group_id.startsWith('GR') 
        ? booking.group_id 
        : `single_${booking.id}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(booking);
    });

    const groupedList: GroupedBooking[] = Object.entries(groups).map(([groupId, bookings]) => ({
      groupId,
      bookings,
      isGroup: groupId.startsWith('GR')
    }));

    groupedList.sort((a, b) => {
      const dateA = new Date(a.bookings[0]?.ngay || 0);
      const dateB = new Date(b.bookings[0]?.ngay || 0);
      return dateB.getTime() - dateA.getTime();
    });

    setGroupedBookings(groupedList);
  };

  const handleCancel = async (bookingId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Bạn có chắc muốn hủy lịch hẹn này? Hành động này không thể hoàn tác.')) return;

    try {
      const res = await bookingService.cancel(bookingId);
      if (res.success) {
        toast.success(res.message || 'Hủy lịch thành công');
        loadBookings();
      } else {
        toast.error(res.message || 'Hủy lịch thất bại');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Hủy lịch thất bại';
      toast.error(msg);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <AlertCircle size={14} className="text-amber-600" />;
      case 'CONFIRMED': return <CheckCircle size={14} className="text-blue-600" />;
      case 'IN_PROGRESS': return <Sparkles size={14} className="text-purple-600" />;
      case 'COMPLETED': return <CheckCircle size={14} className="text-green-600" />;
      case 'CANCELLED': return <XCircle size={14} className="text-red-600" />;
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
      case 'PENDING': return 'bg-amber-50 text-amber-700';
      case 'CONFIRMED': return 'bg-blue-50 text-blue-700';
      case 'IN_PROGRESS': return 'bg-purple-50 text-purple-700';
      case 'COMPLETED': return 'bg-green-50 text-green-700';
      case 'CANCELLED': return 'bg-red-50 text-red-700';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  const getTimelineStatus = (status: string) => {
    const validSteps = ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'];
    if (!validSteps.includes(status)) return [];
    const steps = [...validSteps];
    const currentIndex = steps.indexOf(status);
    return steps.map((step, idx) => ({
      step,
      isCompleted: idx <= currentIndex && status !== 'CANCELLED',
      isActive: idx === currentIndex && status !== 'CANCELLED'
    }));
  };

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.trang_thai === 'PENDING').length,
    confirmed: bookings.filter((b) => b.trang_thai === 'CONFIRMED').length,
    completed: bookings.filter((b) => b.trang_thai === 'COMPLETED').length,
  };

  const resetFilters = () => {
    setFilter('all');
    setFilterDate('');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-stone-50 via-white to-amber-50/30 min-h-screen py-12">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-2xl mb-4 shadow-sm">
            <CalendarDays className="w-8 h-8 text-amber-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-light text-stone-800 mb-3">Lịch hẹn của tôi</h1>
          <div className="w-20 h-0.5 bg-gradient-to-r from-amber-400 to-amber-600 mx-auto rounded-full"></div>
          <p className="text-gray-500 mt-4">Quản lý tất cả lịch hẹn của bạn tại một nơi</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
            <p className="text-2xl font-bold text-stone-800">{stats.total}</p>
            <p className="text-xs text-gray-500">Tổng lịch</p>
          </div>
          <div className="bg-amber-50 rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
            <p className="text-xs text-amber-600">Chờ xác nhận</p>
          </div>
          <div className="bg-blue-50 rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.confirmed}</p>
            <p className="text-xs text-blue-600">Đã xác nhận</p>
          </div>
          <div className="bg-green-50 rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            <p className="text-xs text-green-600">Hoàn thành</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-gray-400" />
              <span className="text-sm text-gray-600">Lọc theo:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setFilter('all')} className={`px-3 py-1 rounded-full text-sm transition ${filter === 'all' ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Tất cả</button>
              <button onClick={() => setFilter('PENDING')} className={`px-3 py-1 rounded-full text-sm transition ${filter === 'PENDING' ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Chờ xác nhận</button>
              <button onClick={() => setFilter('CONFIRMED')} className={`px-3 py-1 rounded-full text-sm transition ${filter === 'CONFIRMED' ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Đã xác nhận</button>
              <button onClick={() => setFilter('COMPLETED')} className={`px-3 py-1 rounded-full text-sm transition ${filter === 'COMPLETED' ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Hoàn thành</button>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="px-3 py-1 border rounded-lg text-sm" />
              {(filter !== 'all' || filterDate) && (
                <button onClick={resetFilters} className="text-xs text-amber-600 hover:text-amber-700">Xóa bộ lọc</button>
              )}
            </div>
          </div>
        </div>

        {/* Bookings List - Grouped by Order */}
        {groupedBookings.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm p-16 text-center border border-gray-100">
            <CalendarDays size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-medium text-gray-800 mb-2">Chưa có lịch hẹn</h3>
            <p className="text-gray-500 mb-6">Bạn chưa có lịch hẹn nào trong danh sách này.</p>
            <Link to="/services" className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition">
              <Calendar size={18} /> Đặt lịch ngay
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedBookings.map((group) => (
              <div key={group.groupId} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
                {/* Group Header */}
                {group.isGroup && (
                  <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-3 border-b border-amber-100">
                    <div className="flex items-center gap-2">
                      <Package size={18} className="text-amber-600" />
                      <span className="text-sm font-medium text-amber-700">
                        Đơn hàng {group.groupId} ({group.bookings.length} dịch vụ)
                      </span>
                    </div>
                  </div>
                )}
                
                {/* Danh sách booking trong group */}
                <div className="divide-y divide-gray-100">
                  {group.bookings.map((booking) => {
                    const bookingDate = new Date(booking.ngay);
                    const today = new Date();
                    const isPast = new Date(bookingDate.toDateString()) < new Date(today.toDateString());
                    const isToday = bookingDate.toDateString() === today.toDateString();

                    return (
                      <div key={booking.id} className="p-5 hover:bg-stone-50/30 transition group/item">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-amber-50">
                              {getStatusIcon(booking.trang_thai)}
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg text-stone-800 group-hover/item:text-amber-600 transition">
                                {booking.dichvu?.ten_dich_vu}
                              </h3>
                              <div className="flex items-center gap-2 mt-1">
                                <MapPin size={14} className="text-gray-400" />
                                <p className="text-sm text-gray-500">{booking.chinhanh?.ten_chi_nhanh}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1 ${getStatusColor(booking.trang_thai)}`}>
                              {getStatusIcon(booking.trang_thai)}{getStatusText(booking.trang_thai)}
                            </span>
                            {isToday && booking.trang_thai === 'CONFIRMED' && (
                              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 text-xs rounded-full">Hôm nay</span>
                            )}
                            {isPast && booking.trang_thai !== 'COMPLETED' && booking.trang_thai !== 'CANCELLED' && (
                              <span className="px-2.5 py-1 bg-gray-100 text-gray-500 text-xs rounded-full">Đã qua</span>
                            )}
                          </div>
                        </div>

                        {/* Timeline */}
                        <div className="mt-4 mb-4 flex items-center justify-between">
                          {getTimelineStatus(booking.trang_thai).map((item, idx) => (
                            <React.Fragment key={item.step}>
                              <div className="flex flex-col items-center">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                  item.isCompleted && booking.trang_thai !== 'CANCELLED' ? 'bg-green-500 text-white' :
                                  item.isActive && booking.trang_thai !== 'CANCELLED' ? 'bg-amber-500 text-white' : 'bg-gray-200'
                                }`}>
                                  {item.isCompleted && booking.trang_thai !== 'CANCELLED' && <CheckCircle size={12} />}
                                  {item.isActive && !item.isCompleted && booking.trang_thai !== 'CANCELLED' && <div className="w-2 h-2 bg-white rounded-full" />}
                                </div>
                                <span className="text-[10px] mt-1 text-gray-500">{getStatusText(item.step)}</span>
                              </div>
                              {idx < 3 && <div className={`flex-1 h-0.5 ${item.isCompleted && booking.trang_thai !== 'CANCELLED' ? 'bg-green-500' : 'bg-gray-200'}`} />}
                            </React.Fragment>
                          ))}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-3 border-t border-b border-gray-50">
                          <div className="flex items-center gap-2">
                            <Calendar size={16} className="text-amber-500" />
                            <span className="text-sm text-gray-600">{format(new Date(booking.ngay), 'EEEE, dd/MM/yyyy', { locale: vi })}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock size={16} className="text-amber-500" />
                            <span className="text-sm text-gray-600">{booking.gio_bat_dau} - {booking.gio_ket_thuc}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <User size={16} className="text-amber-500" />
                            <span className="text-sm text-gray-600">{booking.nhanvien?.ho_ten || 'Chưa phân công'}</span>
                          </div>
                          <div className="flex items-center justify-end">
                            <span className="text-xl font-bold bg-gradient-to-r from-amber-600 to-amber-700 bg-clip-text text-transparent">
                              {booking.dichvu?.gia?.toLocaleString()}đ
                            </span>
                          </div>
                        </div>

                        {booking.ghi_chu && (
                          <div className="mt-3 text-sm text-gray-500 bg-stone-50 p-2 rounded-lg">
                            <span className="font-medium text-amber-600">📝 Ghi chú:</span> {booking.ghi_chu}
                          </div>
                        )}

                        <div className="mt-3 flex justify-between items-center">
                          <div className="flex gap-3">
                            {(booking.trang_thai === 'PENDING' || booking.trang_thai === 'CONFIRMED') && (
                              <button
                                onClick={(e) => handleCancel(booking.id, e)}
                                className="flex items-center gap-1 text-red-500 hover:text-red-700 transition text-sm"
                              >
                                <Trash2 size={14} />
                                Hủy lịch
                              </button>
                            )}
                            {/* ✅ Nút xem hóa đơn */}
                            <button
                              onClick={() => setSelectedBookingId(booking.id)}
                              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition text-sm"
                            >
                              🧾 Xem hóa đơn
                            </button>
                          </div>
                          
                          <Link 
                            to={`/my-bookings/${booking.id}`} 
                            className={`flex items-center gap-1 text-gray-400 transition ml-auto ${!group.isGroup ? 'group-hover/item:text-amber-500' : 'hover:text-amber-500'}`}
                          >
                            <span className="text-sm">Xem chi tiết</span>
                            <ChevronRight size={16} className="transition group-hover/item:translate-x-1" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal xem hóa đơn */}
      {selectedBookingId && (
        <InvoiceModal
          bookingId={selectedBookingId}
          onClose={() => setSelectedBookingId(null)}
        />
      )}
    </div>
  );
};

export default MyBookingsPage;