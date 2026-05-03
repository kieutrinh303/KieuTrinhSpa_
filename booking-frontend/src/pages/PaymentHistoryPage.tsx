import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { CreditCard, Calendar, DollarSign, CheckCircle, Clock, FileText, Download, MapPin, User } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface PaymentHistoryItem {
  id: number;
  so_tien: number;
  phuong_thuc: string;
  trang_thai: string;
  paid_at: string;
  hoadon?: {
    thanh_tien: number;
    giam_gia: number;
    lich_hen?: {
      ma_lich_hen: string;
      ngay: string;
      gio_bat_dau: string;
      gio_ket_thuc: string;
      dichvu?: { ten_dich_vu: string };
      chinhanh?: { ten_chi_nhanh: string };
    };
  };
}

const PaymentHistoryPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<PaymentHistoryItem[]>([]);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      // ✅ SỬA: Gọi API đúng
      const res = await api.get('/payments/history');
      setPayments(res.data?.data || []);
    } catch (error) {
      console.error('Load payments error:', error);
      toast.error('Không thể tải lịch sử thanh toán');
    } finally {
      setLoading(false);
    }
  };

  const downloadInvoice = async (paymentId: number, maLichHen: string) => {
    try {
      // ✅ SỬA: Tạm thời thông báo tính năng đang phát triển
      toast.error('Tính năng đang phát triển. Vui lòng liên hệ quầy để nhận hóa đơn.');
      
      // Khi có API thật, dùng:
      // const res = await api.get(`/invoices/${paymentId}/pdf`, { responseType: 'blob' });
      // const url = window.URL.createObjectURL(new Blob([res.data]));
      // const link = document.createElement('a');
      // link.href = url;
      // link.setAttribute('download', `hoa-don-${maLichHen}.pdf`);
      // document.body.appendChild(link);
      // link.click();
      // link.remove();
      // toast.success('Đã tải hóa đơn');
    } catch (error) {
      toast.error('Không thể tải hóa đơn');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs flex items-center gap-1"><CheckCircle size={12} /> Đã thanh toán</span>;
      case 'PENDING':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs flex items-center gap-1"><Clock size={12} /> Chờ thanh toán</span>;
      case 'FAILED':
        return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs flex items-center gap-1">Thất bại</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">{status}</span>;
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'CASH': return '💵 Tiền mặt';
      case 'MOMO': return '🟣 Ví MoMo';
      case 'VNPAY': return '🏦 VNPAY';
      case 'BANK': return '🏦 Chuyển khoản';
      default: return method;
    }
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
      <div className="container-custom max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 rounded-2xl mb-4 shadow-sm">
            <CreditCard className="w-8 h-8 text-amber-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-light text-stone-800 mb-3">Lịch sử thanh toán</h1>
          <div className="w-20 h-0.5 bg-gradient-to-r from-amber-400 to-amber-600 mx-auto rounded-full"></div>
          <p className="text-gray-500 mt-4">Theo dõi lịch sử giao dịch của bạn</p>
        </div>

        {payments.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-16 text-center">
            <CreditCard size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-medium text-gray-800 mb-2">Chưa có giao dịch</h3>
            <p className="text-gray-500">Bạn chưa có lịch sử thanh toán nào.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {payments.map((payment) => {
              const booking = payment.hoadon?.lich_hen;
              return (
                <div key={payment.id} className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                        <DollarSign size={22} className="text-amber-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-stone-800">
                          Mã đơn: {booking?.ma_lich_hen || `PAY_${payment.id}`}
                        </p>
                        <p className="text-sm text-gray-500">{booking?.dichvu?.ten_dich_vu || 'Dịch vụ làm đẹp'}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {getStatusBadge(payment.trang_thai)}
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                        {getPaymentMethodIcon(payment.phuong_thuc)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-3 border-t border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-amber-500" />
                      <span className="text-sm text-gray-600">
                        {payment.paid_at 
                          ? format(new Date(payment.paid_at), 'dd/MM/yyyy HH:mm')
                          : format(new Date(), 'dd/MM/yyyy')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-amber-500" />
                      <span className="text-sm text-gray-600">
                        {booking?.gio_bat_dau || '--:--'} - {booking?.gio_ket_thuc || '--:--'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-amber-500" />
                      <span className="text-sm text-gray-600">{booking?.chinhanh?.ten_chi_nhanh || 'Chi nhánh'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign size={16} className="text-amber-500" />
                      <span className="text-sm font-semibold text-amber-600">{payment.so_tien?.toLocaleString()}đ</span>
                    </div>
                  </div>

                  {payment.hoadon?.giam_gia && payment.hoadon.giam_gia > 0 && (
                    <div className="mt-3 text-sm text-green-600 bg-green-50 p-2 rounded-lg">
                      🎉 Đã giảm {payment.hoadon.giam_gia.toLocaleString()}đ
                    </div>
                  )}

                  <div className="mt-3 flex justify-end">
                    <button
                      onClick={() => downloadInvoice(payment.id, booking?.ma_lich_hen || `PAY_${payment.id}`)}
                      className="flex items-center gap-2 text-amber-600 hover:text-amber-700 text-sm transition"
                    >
                      <Download size={14} />
                      Tải hóa đơn
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentHistoryPage;