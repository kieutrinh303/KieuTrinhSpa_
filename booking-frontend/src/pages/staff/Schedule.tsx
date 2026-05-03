import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { Calendar, Clock, ChevronLeft, ChevronRight, Building2, Lock } from 'lucide-react';
import { format, addDays, subDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import { vi } from 'date-fns/locale';

interface Branch {
  id: number;
  ten_chi_nhanh: string;
}

const StaffSchedule: React.FC = () => {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<number>(0);
  const [slotsData, setSlotsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBranches();
  }, []);

  useEffect(() => {
    if (selectedBranchId !== 0) {
      loadSchedule();
    }
  }, [currentDate, selectedBranchId, viewMode]);

  const loadBranches = async () => {
    try {
      const res = await api.get('/branches');
      let branchesList: Branch[] = res.data?.data || [];
      
      // Nếu không phải admin, chỉ hiển thị chi nhánh của nhân viên
      const userRole = user?.role;
      const staffBranchId = (user?.info as any)?.chi_nhanh_id; // tạm thời ép kiểu để tránh lỗi TypeScript
      if (userRole !== 'ADMIN' && staffBranchId) {
        branchesList = branchesList.filter(b => b.id === staffBranchId);
      }
      
      setBranches(branchesList);
      if (branchesList.length > 0) {
        setSelectedBranchId(branchesList[0].id);
      } else {
        setBranches([]);
        setLoading(false);
      }
    } catch (error) {
      console.error('Load branches error:', error);
      toast.error('Không thể tải danh sách chi nhánh');
      setLoading(false);
    }
  };

  const loadSchedule = async () => {
  setLoading(true);
  try {
    let startDate, endDate;
    if (viewMode === 'day') {
      startDate = format(currentDate, 'yyyy-MM-dd');
      endDate = startDate;
    } else {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      startDate = format(start, 'yyyy-MM-dd');
      endDate = format(end, 'yyyy-MM-dd');
    }

    const params: any = { start_date: startDate, end_date: endDate };
    // Chỉ gửi branch_id nếu là admin
    if (user?.role === 'ADMIN') {
      params.branch_id = selectedBranchId;
    }
    const res = await api.get('/staff/branch-slots', { params });
    setSlotsData(res.data?.data || []);
  } catch (error) {
    console.error('Load schedule error:', error);
    toast.error('Không thể tải lịch');
  } finally {
    setLoading(false);
  }
};

  const getSlotStatus = (slot: any) => {
    const capacity = 3;
    const bookedCount = slot?.bookedCount || 0;
    const available = capacity - bookedCount;
    
    if (available <= 0) {
      return { status: 'full', text: '🔴 Kín chỗ', color: 'bg-red-100 text-red-700' };
    } else if (available === 1) {
      return { status: 'few', text: '⚠️ Còn 1 chỗ', color: 'bg-yellow-100 text-yellow-700' };
    } else if (available <= 2) {
      return { status: 'few', text: '🟡 Còn ít chỗ', color: 'bg-orange-100 text-orange-600' };
    } else {
      return { status: 'available', text: `🟢 Còn ${available} chỗ`, color: 'bg-green-100 text-green-700' };
    }
  };

  const weekDays = eachDayOfInterval({
    start: startOfWeek(currentDate, { weekStartsOn: 1 }),
    end: endOfWeek(currentDate, { weekStartsOn: 1 })
  });

  const hours = Array.from({ length: 13 }, (_, i) => i + 8);

  const getSlotAtTime = (date: Date, hour: number) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const timeSlot = `${hour.toString().padStart(2, '0')}:00`;
    return slotsData.find(s => s.date === dateStr && s.time_slot === timeSlot);
  };

  const changeDate = (direction: 'prev' | 'next') => {
    if (viewMode === 'day') {
      setCurrentDate(prev => direction === 'prev' ? subDays(prev, 1) : addDays(prev, 1));
    } else {
      setCurrentDate(prev => direction === 'prev' ? subDays(prev, 7) : addDays(prev, 7));
    }
  };

  if (loading && branches.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  if (branches.length === 0) {
    return (
      <div className="text-center py-20">
        <Building2 size={48} className="mx-auto text-gray-300 mb-4" />
        <h3 className="text-xl font-medium text-gray-800">Chưa có chi nhánh nào</h3>
        <p className="text-gray-500 mt-2">Vui lòng liên hệ quản trị viên để thêm chi nhánh.</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-stone-50 via-white to-amber-50/30 min-h-screen py-8">
      <div className="container-custom">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-stone-800">Tổng quan lịch chi nhánh</h1>
            <p className="text-gray-500 text-sm mt-1">Xem tình trạng khung giờ theo từng chi nhánh</p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(parseInt(e.target.value))}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
            >
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>{branch.ten_chi_nhanh}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-blue-50 rounded-xl p-3 mb-6 flex items-center gap-2 text-sm text-blue-700">
          <Lock size={16} />
          <span>Bạn đang ở chế độ xem tổng quan. Để xem chi tiết lịch hẹn, vui lòng truy cập trang quản trị.</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('day')}
                className={`px-4 py-2 rounded-lg transition ${viewMode === 'day' ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                Ngày
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-4 py-2 rounded-lg transition ${viewMode === 'week' ? 'bg-amber-600 text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                Tuần
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={() => changeDate('prev')} className="p-2 rounded-lg hover:bg-gray-100">
                <ChevronLeft size={20} />
              </button>
              <span className="font-medium text-stone-800">
                {viewMode === 'day' 
                  ? format(currentDate, 'EEEE, dd/MM/yyyy', { locale: vi })
                  : `Tuần ${format(currentDate, 'dd/MM', { locale: vi })} - ${format(addDays(currentDate, 6), 'dd/MM/yyyy', { locale: vi })}`
                }
              </span>
              <button onClick={() => changeDate('next')} className="p-2 rounded-lg hover:bg-gray-100">
                <ChevronRight size={20} />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-3 py-1 bg-gray-100 rounded-lg text-sm hover:bg-gray-200"
              >
                Hôm nay
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {viewMode === 'day' ? (
              <div>
                <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-3">
                  <h3 className="text-white font-semibold">
                    {format(currentDate, 'EEEE, dd/MM/yyyy', { locale: vi })}
                  </h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {hours.map(hour => {
                    const slot = getSlotAtTime(currentDate, hour);
                    const status = getSlotStatus(slot);
                    return (
                      <div key={hour} className="flex">
                        <div className="w-24 py-3 px-4 bg-gray-50 border-r border-gray-100">
                          <span className="font-medium text-gray-600">{hour}:00</span>
                        </div>
                        <div className="flex-1 py-2 px-4">
                          <div className={`p-3 rounded-lg ${status.color}`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Clock size={16} />
                                <span className="font-medium">Khung giờ {hour}:00 - {hour + 1}:00</span>
                              </div>
                              <span className="text-sm font-semibold">{status.text}</span>
                            </div>
                            {status.status === 'available' && <p className="text-xs mt-1 opacity-75">Khung giờ này còn chỗ trống</p>}
                            {status.status === 'full' && <p className="text-xs mt-1 opacity-75">Khung giờ này đã kín chỗ</p>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="w-24 py-3 px-2 text-left text-sm font-medium text-gray-500">Giờ</th>
                      {weekDays.map(day => (
                        <th key={day.toString()} className="py-3 px-2 text-center min-w-[120px]">
                          <div className="font-medium text-stone-800">{format(day, 'EEEE', { locale: vi })}</div>
                          <div className="text-sm text-gray-500">{format(day, 'dd/MM')}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {hours.map(hour => (
                      <tr key={hour} className="border-t border-gray-100">
                        <td className="py-3 px-2 text-center bg-gray-50 font-medium text-gray-600">
                          {hour}:00
                        </td>
                        {weekDays.map(day => {
                          const slot = getSlotAtTime(day, hour);
                          const status = getSlotStatus(slot);
                          return (
                            <td key={day.toString()} className="py-2 px-2">
                              <div className={`p-2 rounded-lg text-center text-sm ${status.color}`}>
                                <p className="font-medium">{status.text}</p>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-4 justify-center">
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-500 rounded-full"></div><span className="text-xs">Còn nhiều chỗ</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-yellow-500 rounded-full"></div><span className="text-xs">Còn ít chỗ</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-full"></div><span className="text-xs">Đã kín chỗ</span></div>
        </div>
      </div>
    </div>
  );
};

export default StaffSchedule;