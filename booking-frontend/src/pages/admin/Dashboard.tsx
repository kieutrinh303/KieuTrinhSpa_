// src/pages/admin/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import api from '../../services/api';
import { 
  Users, Scissors, Calendar, DollarSign, TrendingUp, 
  MapPin, UserCheck 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
    loadRecentBookings();
  }, []);

  const loadStats = async () => {
    try {
      const res = await adminService.getDashboardStats();
      setStats(res.data);
    } catch (error) {
      console.error('Load stats error:', error);
    }
  };

  const loadRecentBookings = async () => {
    try {
      // Gọi API lấy tất cả bookings (không phân trang)
      const res = await api.get('/admin/bookings');
      let bookings = res.data?.data || res.data || [];
      // Sắp xếp theo ngày giảm dần và lấy 5 mới nhất
      bookings = bookings
        .sort((a: any, b: any) => new Date(b.ngay).getTime() - new Date(a.ngay).getTime())
        .slice(0, 5);
      setRecentBookings(bookings);
    } catch (error) {
      console.error('Load recent bookings error:', error);
      setRecentBookings([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">Tổng quan hoạt động kinh doanh</p>
      </div>

      {/* Stats Cards - Hàng 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Tổng khách hàng</p>
              <p className="text-3xl font-bold text-stone-800">{stats?.overview?.total_customers || 0}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Tổng nhân viên</p>
              <p className="text-3xl font-bold text-stone-800">{stats?.overview?.total_staff || 0}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <UserCheck className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Dịch vụ</p>
              <p className="text-3xl font-bold text-stone-800">{stats?.overview?.total_services || 0}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Scissors className="text-purple-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Lịch hẹn hôm nay</p>
              <p className="text-3xl font-bold text-stone-800">{stats?.overview?.today_bookings || 0}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <Calendar className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Hàng 2: Doanh thu & Top dịch vụ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <DollarSign size={20} className="text-amber-600" />
            <h2 className="text-lg font-semibold text-stone-800">Doanh thu</h2>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl">
              <span className="text-gray-600">Tháng này</span>
              <span className="text-2xl font-bold text-green-600">
                {stats?.revenue?.monthly?.toLocaleString()}đ
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-xl">
              <span className="text-gray-600">Năm nay</span>
              <span className="text-2xl font-bold text-blue-600">
                {stats?.revenue?.yearly?.toLocaleString()}đ
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-amber-50 rounded-xl">
              <span className="text-gray-600">Trung bình tháng</span>
              <span className="text-xl font-bold text-amber-600">
                {Math.round((stats?.revenue?.yearly || 0) / 12).toLocaleString()}đ
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={20} className="text-amber-600" />
            <h2 className="text-lg font-semibold text-stone-800">Top dịch vụ bán chạy</h2>
          </div>
          <div className="space-y-3">
            {stats?.top_services?.map((service: any, index: number) => (
              <div key={service.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </span>
                  <span className="font-medium text-gray-700">{service.ten_dich_vu}</span>
                </div>
                <span className="font-semibold text-amber-600">{service.booking_count} lượt</span>
              </div>
            ))}
            {(!stats?.top_services || stats.top_services.length === 0) && (
              <p className="text-gray-400 text-center py-4">Chưa có dữ liệu</p>
            )}
          </div>
        </div>
      </div>

      {/* Lịch hẹn gần đây */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
            <Calendar size={20} className="text-amber-600" />
            Lịch hẹn gần đây
          </h2>
          <Link to="/admin/bookings" className="text-amber-600 hover:text-amber-700 text-sm">Xem tất cả →</Link>
        </div>
        {recentBookings.length === 0 ? (
          <p className="text-gray-400 text-center py-8">Chưa có lịch hẹn</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Mã</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Khách hàng</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Dịch vụ</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Thời gian</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentBookings.map((booking: any) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-mono">{booking.ma_lich_hen}</td>
                    <td className="px-4 py-3 text-sm">{booking.khachhang?.ho_ten}</td>
                    <td className="px-4 py-3 text-sm">{booking.dichvu?.ten_dich_vu}</td>
                    <td className="px-4 py-3 text-sm">{format(new Date(booking.ngay), 'dd/MM/yyyy HH:mm')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        booking.trang_thai === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        booking.trang_thai === 'CONFIRMED' ? 'bg-blue-100 text-blue-700' :
                        booking.trang_thai === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {booking.trang_thai === 'PENDING' ? 'Chờ' : 
                         booking.trang_thai === 'CONFIRMED' ? 'Đã xác nhận' : 
                         booking.trang_thai === 'COMPLETED' ? 'Hoàn thành' : 'Đã hủy'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Thao tác nhanh */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-stone-800 mb-4">Thao tác nhanh</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/admin/services" className="p-4 border border-gray-100 rounded-xl hover:shadow-md transition text-center group">
            <Scissors className="mx-auto mb-2 text-gray-400 group-hover:text-amber-600 transition" size={24} />
            <span className="text-sm text-gray-600 group-hover:text-amber-600">Quản lý dịch vụ</span>
          </Link>
          <Link to="/admin/staff" className="p-4 border border-gray-100 rounded-xl hover:shadow-md transition text-center group">
            <Users className="mx-auto mb-2 text-gray-400 group-hover:text-amber-600 transition" size={24} />
            <span className="text-sm text-gray-600 group-hover:text-amber-600">Quản lý nhân viên</span>
          </Link>
          <Link to="/admin/revenue" className="p-4 border border-gray-100 rounded-xl hover:shadow-md transition text-center group">
            <DollarSign className="mx-auto mb-2 text-gray-400 group-hover:text-amber-600 transition" size={24} />
            <span className="text-sm text-gray-600 group-hover:text-amber-600">Báo cáo doanh thu</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;