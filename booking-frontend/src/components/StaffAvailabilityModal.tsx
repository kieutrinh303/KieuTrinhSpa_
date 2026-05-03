import React, { useState, useEffect } from 'react';
import { X, Clock, UserCheck, UserX, Calendar, Users } from 'lucide-react';
import { branchService } from '../services/branch.service';
import api from '../services/api';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface StaffAvailabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  branchId: number;
  serviceId: number;
  date: string;
  currentBookingId?: number;
  onSelectStaff?: (staffId: number) => void;
}

const StaffAvailabilityModal: React.FC<StaffAvailabilityModalProps> = ({
  isOpen,
  onClose,
  branchId,
  serviceId,
  date,
  currentBookingId,
  onSelectStaff
}) => {
  const [staffList, setStaffList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [bookingsInTime, setBookingsInTime] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen && branchId && serviceId && date) {
      loadStaffAvailability();
      loadBookingsInTime();
    }
  }, [isOpen, branchId, serviceId, date]);

  const loadStaffAvailability = async () => {
    setLoading(true);
    try {
      const formattedDate = date.split('T')[0];
      const res = await branchService.getAvailableStaffByDate(branchId, serviceId, formattedDate);
      setStaffList(res.data || []);
    } catch (error) {
      console.error('Load staff error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadBookingsInTime = async () => {
    try {
      const formattedDate = date.split('T')[0];
      const res = await api.get('/admin/bookings', {
        params: {
          branch_id: branchId,
          date: formattedDate
        }
      });
      const allBookings = res.data?.data || [];
      // Lọc các lịch hẹn trong cùng khung giờ (nếu có)
      setBookingsInTime(allBookings);
    } catch (error) {
      console.error('Load bookings error:', error);
    }
  };

  const handleSelectStaff = (staffId: number) => {
    if (onSelectStaff) {
      onSelectStaff(staffId);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-amber-600" />
            <h2 className="text-xl font-bold text-stone-800">Phân công nhân viên</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
            <X size={20} />
          </button>
        </div>

        {/* Nội dung */}
        <div className="p-6 space-y-6">
          {/* Thông tin khung giờ */}
          <div className="bg-amber-50 rounded-xl p-4">
            <div className="flex items-center gap-2 text-amber-700 mb-2">
              <Calendar size={18} />
              <span className="font-medium">Thông tin khung giờ</span>
            </div>
            <p className="text-sm text-gray-600">
              Ngày: <span className="font-medium">{format(new Date(date), 'dd/MM/yyyy', { locale: vi })}</span>
            </p>
          </div>

          {/* Danh sách nhân viên rảnh */}
          <div>
            <h3 className="font-semibold text-stone-800 mb-3 flex items-center gap-2">
              <UserCheck size={18} className="text-green-600" />
              Nhân viên có thể phân công ({staffList.length})
            </h3>
            {loading ? (
              <div className="text-center py-8 text-gray-400">Đang tải...</div>
            ) : staffList.length === 0 ? (
              <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-xl">
                Không có nhân viên nào rảnh trong khung giờ này
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {staffList.map((staff) => (
                  <button
                    key={staff.id}
                    onClick={() => handleSelectStaff(staff.id)}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-xl hover:border-amber-300 hover:bg-amber-50 transition-all duration-200 text-left"
                  >
                    <div>
                      <p className="font-medium text-gray-800">{staff.ho_ten}</p>
                      <p className="text-xs text-gray-400">{staff.chuc_vu || 'Nhân viên'}</p>
                    </div>
                    <div className="text-amber-600">
                      <UserCheck size={18} />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Danh sách khách hàng đã đặt trong khung giờ (tham khảo) */}
          {bookingsInTime.length > 0 && (
            <div>
              <h3 className="font-semibold text-stone-800 mb-3 flex items-center gap-2">
                <UserX size={18} className="text-amber-600" />
                Khách hàng đã đặt trong ngày ({bookingsInTime.length})
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {bookingsInTime.slice(0, 5).map((booking: any) => (
                  <div key={booking.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm">
                    <span className="font-medium">{booking.khachhang?.ho_ten}</span>
                    <span className="text-gray-400">
                      {booking.gio_bat_dau} - {booking.gio_ket_thuc}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      booking.trang_thai === 'CONFIRMED' ? 'bg-blue-100 text-blue-600' :
                      booking.trang_thai === 'PENDING' ? 'bg-amber-100 text-amber-600' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                      {booking.trang_thai === 'CONFIRMED' ? 'Đã xác nhận' :
                       booking.trang_thai === 'PENDING' ? 'Chờ' : booking.trang_thai}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default StaffAvailabilityModal;