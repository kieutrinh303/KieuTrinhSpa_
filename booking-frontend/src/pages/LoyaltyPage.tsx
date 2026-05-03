import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Award, Gift, Star, TrendingUp, Calendar, Clock, ChevronRight, Sparkles, Heart } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

// ============================================
// THÊM INTERFACE
// ============================================
interface PointsHistoryItem {
  id: number;
  so_diem: number;
  loai: 'CONG' | 'TRU';
  mo_ta: string;
  created_at: string;
}

interface VoucherItem {
  id: number;
  ma_voucher: string;
  ten_voucher: string;
  loai_giam: 'PERCENT' | 'FIXED';
  gia_tri: number;
  ngay_ket_thuc: string;
  diem_doi?: number;
}

const LoyaltyPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState(user?.info?.diem_thuong || 0);
  const [pointsHistory, setPointsHistory] = useState<PointsHistoryItem[]>([]);
  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);

  useEffect(() => {
    if (!user) return;
    loadPoints();
    loadVouchers();
  }, [user]);

  const loadPoints = async () => {
    try {
      const res = await api.get('/customer/points-history');
      // Lấy điểm từ API hoặc fallback từ user context
      const currentPoints = res.data?.data?.current_points ?? user?.info?.diem_thuong ?? 0;
      setPoints(currentPoints);
      setPointsHistory(res.data?.data?.history || []);
    } catch (error) {
      console.error('Load points error:', error);
      // Fallback to user context
      setPoints(user?.info?.diem_thuong || 0);
      setPointsHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const loadVouchers = async () => {
    try {
      const res = await api.get('/vouchers/available');
      // Kiểm tra cấu trúc response
      const voucherList = res.data?.data || res.data || [];
      setVouchers(voucherList);
    } catch (error) {
      console.error('Load vouchers error:', error);
      setVouchers([]);
    }
  };

  const exchangePoints = async (voucherId: number, pointsNeeded: number) => {
    if (points < pointsNeeded) {
      toast.error(`Bạn cần ${pointsNeeded} điểm để đổi voucher này`);
      return;
    }

    try {
      await api.post('/customer/exchange-points', { voucher_id: voucherId });
      toast.success('Đổi điểm thành công! Voucher đã được thêm vào tài khoản');
      loadPoints(); // Refresh points
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Đổi điểm thất bại');
    }
  };

  const getLevel = (points: number) => {
    if (points >= 1000) return { name: 'Kim Cương', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (points >= 500) return { name: 'Vàng', color: 'text-amber-600', bg: 'bg-amber-100' };
    if (points >= 200) return { name: 'Bạc', color: 'text-gray-600', bg: 'bg-gray-100' };
    return { name: 'Đồng', color: 'text-orange-600', bg: 'bg-orange-100' };
  };

  // Tính điểm cần để đổi voucher (nếu chưa có diem_doi)
  const getPointsNeeded = (voucher: VoucherItem) => {
    if (voucher.diem_doi) return voucher.diem_doi;
    // Ví dụ: 100 điểm = 10,000đ
    const giaTri = voucher.loai_giam === 'PERCENT' ? 50000 : voucher.gia_tri;
    return Math.max(50, Math.ceil(giaTri / 1000) * 10);
  };

  const level = getLevel(points);
  const nextLevelPoints = points < 200 ? 200 : points < 500 ? 500 : points < 1000 ? 1000 : null;
  const progress = nextLevelPoints ? (points / nextLevelPoints) * 100 : 100;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-stone-50 via-white to-amber-50/30 min-h-screen py-12">
      <div className="container-custom max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-2xl mb-4 shadow-sm">
            <Award className="w-8 h-8 text-amber-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-light text-stone-800 mb-3">Điểm thưởng của tôi</h1>
          <div className="w-20 h-0.5 bg-gradient-to-r from-amber-400 to-amber-600 mx-auto rounded-full"></div>
          <p className="text-gray-500 mt-4">Tích điểm và nhận ưu đãi đặc biệt</p>
        </div>

        {/* Points Card */}
        <div className="bg-gradient-to-r from-amber-600 to-amber-700 rounded-2xl p-6 mb-8 text-white shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-amber-100 text-sm">Tổng điểm hiện tại</p>
              <p className="text-5xl font-bold mt-1">{points}</p>
              <div className="flex items-center gap-2 mt-3">
                <div className={`${level.bg} rounded-full px-3 py-1 text-xs font-semibold ${level.color}`}>
                  {level.name} thành viên
                </div>
              </div>
            </div>
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <Award size={40} className="text-white" />
            </div>
          </div>
        </div>

        {/* Progress to next level */}
        {nextLevelPoints && (
          <div className="bg-white rounded-2xl p-5 mb-8 shadow-sm">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Tiến trình lên {level.name === 'Đồng' ? 'Bạc' : level.name === 'Bạc' ? 'Vàng' : 'Kim Cương'}</span>
              <span className="text-amber-600 font-medium">{points}/{nextLevelPoints} điểm</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-amber-600 h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}

        {/* How to earn points */}
        <div className="bg-white rounded-2xl p-5 mb-8 shadow-sm">
          <h2 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-amber-600" />
            Cách tích điểm
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <Star size={18} className="text-green-600" />
              </div>
              <div>
                <p className="font-medium text-stone-800">Đặt dịch vụ</p>
                <p className="text-xs text-gray-500">Tích 10% giá trị dịch vụ</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <Heart size={18} className="text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-stone-800">Đánh giá dịch vụ</p>
                <p className="text-xs text-gray-500">+10 điểm cho mỗi đánh giá</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl">
              <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                <Gift size={18} className="text-amber-600" />
              </div>
              <div>
                <p className="font-medium text-stone-800">Sinh nhật</p>
                <p className="text-xs text-gray-500">+200 điểm vào tháng sinh nhật</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Sparkles size={18} className="text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-stone-800">Giới thiệu bạn bè</p>
                <p className="text-xs text-gray-500">+50 điểm cho mỗi lần giới thiệu</p>
              </div>
            </div>
          </div>
        </div>

        {/* Exchange Vouchers */}
        {vouchers.length > 0 && (
          <div className="bg-white rounded-2xl p-5 mb-8 shadow-sm">
            <h2 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
              <Gift size={20} className="text-amber-600" />
              Đổi điểm lấy ưu đãi
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vouchers.map((voucher) => {
                const pointsNeeded = getPointsNeeded(voucher);
                return (
                  <div key={voucher.id} className="border border-gray-100 rounded-xl p-4 hover:shadow-md transition">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-stone-800">{voucher.ten_voucher}</h3>
                        <p className="text-sm text-gray-500 mt-1">
                          Giảm {voucher.loai_giam === 'PERCENT' ? `${voucher.gia_tri}%` : `${voucher.gia_tri?.toLocaleString()}đ`}
                        </p>
                        <p className="text-xs text-amber-600 font-medium mt-2">
                          Cần {pointsNeeded} điểm
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          HSD: {new Date(voucher.ngay_ket_thuc).toLocaleDateString('vi-VN')}
                        </p>
                      </div>
                      <button
                        onClick={() => exchangePoints(voucher.id, pointsNeeded)}
                        disabled={points < pointsNeeded}
                        className={`px-4 py-2 rounded-lg text-sm transition ${
                          points < pointsNeeded
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-amber-600 text-white hover:bg-amber-700'
                        }`}
                      >
                        Đổi ngay
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Points History */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
            <Clock size={20} className="text-amber-600" />
            Lịch sử tích điểm
          </h2>
          {pointsHistory.length === 0 ? (
            <div className="text-center py-8">
              <Award size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">Chưa có lịch sử tích điểm</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pointsHistory.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${item.loai === 'CONG' ? 'bg-green-100' : 'bg-red-100'}`}>
                      {item.loai === 'CONG' ? '+' : '-'}
                    </div>
                    <div>
                      <p className="font-medium text-stone-800">{item.mo_ta || 'Tích điểm từ dịch vụ'}</p>
                      <p className="text-xs text-gray-400">{format(new Date(item.created_at), 'dd/MM/yyyy HH:mm')}</p>
                    </div>
                  </div>
                  <span className={`font-semibold ${item.loai === 'CONG' ? 'text-green-600' : 'text-red-600'}`}>
                    {item.loai === 'CONG' ? `+${item.so_diem}` : `-${item.so_diem}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoyaltyPage;