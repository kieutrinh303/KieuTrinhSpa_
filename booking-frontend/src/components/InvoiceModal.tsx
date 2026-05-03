import React, { useEffect, useState } from 'react';
import { X, Printer } from 'lucide-react';
import { bookingService } from '../services/booking.service';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface InvoiceModalProps {
  bookingId: number;
  onClose: () => void;
}

const InvoiceModal: React.FC<InvoiceModalProps> = ({ bookingId, onClose }) => {
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvoice();
  }, [bookingId]);

  const loadInvoice = async () => {
    try {
      const res = await bookingService.getById(bookingId);
      setBooking(res.data);
    } catch (error) {
      console.error('Load invoice error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-6">Đang tải...</div>
      </div>
    );
  }

  if (!booking) return null;

  const invoice = booking.hoadon;
  const payment = invoice?.thanhtoan;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-stone-800">🧾 HÓA ĐƠN THANH TOÁN</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
            <X size={20} />
          </button>
        </div>

        {/* Nội dung hóa đơn */}
        <div className="p-6 space-y-5" id="invoice-content">
          {/* Thông tin chung */}
          <div className="border-b pb-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Mã hóa đơn:</span>
              <span className="font-medium">HD{invoice?.id || booking.id}</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="text-gray-500">Ngày tạo:</span>
              <span>{format(new Date(booking.created_at || booking.ngay), 'dd/MM/yyyy HH:mm', { locale: vi })}</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="text-gray-500">Trạng thái:</span>
              <span className={`font-medium ${payment?.trang_thai === 'SUCCESS' ? 'text-green-600' : 'text-amber-600'}`}>
                {payment?.trang_thai === 'SUCCESS' ? 'Đã thanh toán' : 'Chưa thanh toán'}
              </span>
            </div>
          </div>

          {/* Thông tin dịch vụ */}
          <div>
            <h3 className="font-semibold text-stone-700 mb-2">Thông tin dịch vụ</h3>
            <div className="bg-stone-50 rounded-lg p-3 space-y-2">
              <div className="flex justify-between">
                <span>{booking.dichvu?.ten_dich_vu}</span>
                <span className="font-medium">{booking.dichvu?.gia?.toLocaleString()}đ</span>
              </div>
              <div className="text-sm text-gray-500">
                Thời gian: {booking.dichvu?.thoi_gian} phút
              </div>
            </div>
          </div>

          {/* Chi nhánh & nhân viên */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Chi nhánh</p>
              <p className="font-medium">{booking.chinhanh?.ten_chi_nhanh}</p>
              <p className="text-xs text-gray-400">{booking.chinhanh?.dia_chi}</p>
            </div>
            <div>
              <p className="text-gray-500">Nhân viên</p>
              <p className="font-medium">{booking.nhanvien?.ho_ten || 'Chưa phân công'}</p>
            </div>
          </div>

          {/* Thời gian */}
          <div className="text-sm">
            <p className="text-gray-500">Thời gian thực hiện</p>
            <p className="font-medium">
              {format(new Date(booking.ngay), 'EEEE, dd/MM/yyyy', { locale: vi })}
              {' • '}
              {booking.gio_bat_dau} - {booking.gio_ket_thuc}
            </p>
          </div>

          {/* Thanh toán */}
          {invoice && (
            <div className="border-t pt-3">
              <h3 className="font-semibold text-stone-700 mb-2">Chi tiết thanh toán</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Tổng tiền:</span>
                  <span>{invoice.tong_tien?.toLocaleString()}đ</span>
                </div>
                {invoice.giam_gia > 0 && (
                  <div className="flex justify-between text-red-500">
                    <span>Giảm giá:</span>
                    <span>-{invoice.giam_gia?.toLocaleString()}đ</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base pt-2 border-t">
                  <span>Thành tiền:</span>
                  <span className="text-amber-600">{invoice.thanh_tien?.toLocaleString()}đ</span>
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-gray-500">Phương thức:</span>
                  <span className="font-medium">
                    {payment?.phuong_thuc === 'CASH' ? '💵 Tiền mặt' :
                     payment?.phuong_thuc === 'MOMO' ? '🟣 Ví MoMo' :
                     payment?.phuong_thuc === 'VNPAY' ? '🏦 VNPAY' : payment?.phuong_thuc}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Ghi chú nếu có */}
          {booking.ghi_chu && (
            <div className="text-sm text-gray-500 border-t pt-3">
              <p className="font-medium text-gray-600">Ghi chú:</p>
              <p>{booking.ghi_chu}</p>
            </div>
          )}
        </div>

        {/* Footer - nút in và đóng */}
        <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            <Printer size={16} /> In hóa đơn
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;