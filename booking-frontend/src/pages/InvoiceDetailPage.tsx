// src/pages/InvoiceDetailPage.tsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { bookingService } from "../services/booking.service";
import { toast } from "react-hot-toast";
import {
  FileText,
  Calendar,
  User,
  Scissors,
  DollarSign,
  Printer,
  Download,
  CreditCard,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

// ============================================
// THÊM INTERFACE
// ============================================
interface ThanhToanType {
  trang_thai: string;
  paid_at: string;
  phuong_thuc: string;
}

interface HoaDonType {
  id: number;
  tong_tien: number;
  giam_gia: number;
  diem_su_dung: number;
  tien_giam_tu_diem: number;
  thanh_tien: number;
  created_at: string;
  trang_thai?: string;
  thanhtoan?: ThanhToanType;
  lich_hen?: {
    id: number;
    khachhang?: { ho_ten: string; sdt: string; taikhoan?: { email: string } };
    dichvu?: { ten_dich_vu: string };
    chinhanh?: { ten_chi_nhanh: string };
    gio_bat_dau: string;
    gio_ket_thuc: string;
    ngay: string;
  };
}

const InvoiceDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<HoaDonType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvoice();
  }, [id]);

  // SỬA: Lấy dữ liệu từ bookingService thay vì API /invoices
  const loadInvoice = async () => {
    try {
      const res = await bookingService.getById(Number(id));
      // Lấy hóa đơn từ booking detail
      const hoadon = res.data?.hoadon;
      if (hoadon) {
        setInvoice({ ...hoadon, lich_hen: res.data });
      } else {
        toast.error("Không tìm thấy hóa đơn");
        navigate("/my-bookings");
      }
    } catch (error) {
      console.error("Load invoice error:", error);
      toast.error("Không thể tải hóa đơn");
      navigate("/my-bookings");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // SỬA: Dùng html2pdf hoặc bỏ qua nếu không cần
  const handleDownloadPDF = () => {
    const element = document.getElementById("invoice-print");
    if (element) {
      // Có thể thêm thư viện html2pdf nếu cần
      toast.error("Tính năng đang phát triển"); // ← SỬA DÒNG NÀY
    } else {
      toast.error("Không thể tải hóa đơn");
    }
  };

  // SỬA: Chuyển sang PaymentPage thay vì toast
  const handlePayment = async (method: string) => {
    const bookingId = invoice?.lich_hen?.id;
    if (bookingId) {
      navigate(`/payment/${bookingId}`, {
        state: {
          booking: invoice?.lich_hen,
          invoice: invoice,
          amount: invoice?.thanh_tien,
        },
      });
    } else {
      toast.error("Không tìm thấy thông tin đặt lịch");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  if (!invoice) return null;

  const isPaid = invoice.thanhtoan?.trang_thai === "SUCCESS";

  return (
    <div className="bg-stone-50 min-h-screen py-12">
      <div className="container-custom max-w-3xl mx-auto px-4">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="group flex items-center gap-2 text-gray-500 hover:text-amber-600 mb-6 transition"
        >
          <ArrowLeft
            size={18}
            className="group-hover:-translate-x-1 transition"
          />
          <span>Quay lại</span>
        </button>

        {/* Invoice Card */}
        <div
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
          id="invoice-print"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-stone-800 to-stone-700 px-6 py-5 text-white">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold">HÓA ĐƠN DỊCH VỤ</h1>
                <p className="text-white/70 text-sm mt-1">
                  Mã số: INV-{invoice.id || id}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-white/70">Ngày tạo</p>
                <p className="font-medium">
                  {format(new Date(invoice.created_at), "dd/MM/yyyy HH:mm")}
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Thông tin khách hàng */}
            <div className="border-b pb-4">
              <h3 className="font-semibold text-stone-800 mb-3 flex items-center gap-2">
                <User size={18} className="text-amber-600" />
                Thông tin khách hàng
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Họ tên</p>
                  <p className="font-medium">
                    {invoice.lich_hen?.khachhang?.ho_ten || "Chưa có"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Số điện thoại</p>
                  <p className="font-medium">
                    {invoice.lich_hen?.khachhang?.sdt || "Chưa có"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Email</p>
                  <p className="font-medium">
                    {invoice.lich_hen?.khachhang?.taikhoan?.email || "Chưa có"}
                  </p>
                </div>
              </div>
            </div>

            {/* Thông tin dịch vụ */}
            <div className="border-b pb-4">
              <h3 className="font-semibold text-stone-800 mb-3 flex items-center gap-2">
                <Scissors size={18} className="text-amber-600" />
                Thông tin dịch vụ
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Tên dịch vụ</p>
                  <p className="font-medium">
                    {invoice.lich_hen?.dichvu?.ten_dich_vu || "Chưa có"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Chi nhánh</p>
                  <p className="font-medium">
                    {invoice.lich_hen?.chinhanh?.ten_chi_nhanh || "Chưa có"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Thời gian</p>
                  <p className="font-medium">
                    {invoice.lich_hen?.gio_bat_dau || "Chưa có"} -{" "}
                    {invoice.lich_hen?.gio_ket_thuc || "Chưa có"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Ngày thực hiện</p>
                  <p className="font-medium">
                    {invoice.lich_hen?.ngay
                      ? format(new Date(invoice.lich_hen.ngay), "dd/MM/yyyy")
                      : "Chưa có"}
                  </p>
                </div>
              </div>
            </div>

            {/* Chi tiết thanh toán */}
            <div className="border-b pb-4">
              <h3 className="font-semibold text-stone-800 mb-3 flex items-center gap-2">
                <DollarSign size={18} className="text-amber-600" />
                Chi tiết thanh toán
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tổng tiền dịch vụ:</span>
                  <span className="font-medium">
                    {invoice.tong_tien?.toLocaleString()}đ
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Giảm giá:</span>
                  <span className="text-red-500">
                    -{invoice.giam_gia?.toLocaleString()}đ
                  </span>
                </div>
                {invoice.diem_su_dung > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sử dụng điểm:</span>
                    <span className="text-green-600">
                      -{invoice.tien_giam_tu_diem?.toLocaleString()}đ
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t">
                  <span className="font-semibold text-lg">Thành tiền:</span>
                  <span className="text-2xl font-bold text-amber-600">
                    {invoice.thanh_tien?.toLocaleString()}đ
                  </span>
                </div>
              </div>
            </div>

            {/* Trạng thái thanh toán */}
            <div className="bg-stone-50 rounded-xl p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <CreditCard size={18} className="text-amber-600" />
                  <span className="font-medium">Trạng thái thanh toán:</span>
                </div>
                {isPaid ? (
                  <span className="flex items-center gap-1 text-green-600 font-semibold">
                    <CheckCircle size={16} /> Đã thanh toán
                  </span>
                ) : (
                  <span className="text-yellow-600 font-semibold">
                    Chưa thanh toán
                  </span>
                )}
              </div>
              {invoice.thanhtoan?.paid_at && (
                <p className="text-sm text-gray-500 mt-2">
                  Thời gian thanh toán:{" "}
                  {format(
                    new Date(invoice.thanhtoan.paid_at),
                    "dd/MM/yyyy HH:mm"
                  )}
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-4">
              <button
                onClick={handlePrint}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-xl hover:bg-gray-300 transition flex items-center justify-center gap-2"
              >
                <Printer size={18} /> In hóa đơn
              </button>
              <button
                onClick={handleDownloadPDF}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-xl hover:bg-gray-300 transition flex items-center justify-center gap-2"
              >
                <Download size={18} /> Tải PDF
              </button>
            </div>

            {/* Payment Methods (nếu chưa thanh toán) */}
            {!isPaid && (
              <div className="border-t pt-4">
                <h3 className="font-semibold text-stone-800 mb-3">
                  Chọn phương thức thanh toán
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handlePayment("CASH")}
                    className="p-3 border rounded-xl hover:border-amber-500 hover:bg-amber-50 transition text-center"
                  >
                    💰 Tiền mặt
                  </button>
                  <button
                    onClick={() => handlePayment("MOMO")}
                    className="p-3 border rounded-xl hover:border-amber-500 hover:bg-amber-50 transition text-center"
                  >
                    📱 Momo
                  </button>
                  <button
                    onClick={() => handlePayment("VNPAY")}
                    className="p-3 border rounded-xl hover:border-amber-500 hover:bg-amber-50 transition text-center"
                  >
                    💳 VNPay
                  </button>
                  <button
                    onClick={() => handlePayment("BANK")}
                    className="p-3 border rounded-xl hover:border-amber-500 hover:bg-amber-50 transition text-center"
                  >
                    🏦 Chuyển khoản
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 text-center text-sm text-gray-500 border-t">
            <p>Cảm ơn quý khách! Hẹn gặp lại!</p>
            <p className="text-xs mt-1">
              BeautyBooking - Hệ thống đặt lịch làm đẹp
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetailPage;
