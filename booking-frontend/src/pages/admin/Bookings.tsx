// src/pages/admin/Bookings.tsx
import React, { useState, useEffect } from "react";
import { adminService } from "../../services/admin.service";
import api from "../../services/api";
import { toast } from "react-hot-toast";
import {
  Search,
  Calendar,
  User,
  Scissors,
  MapPin,
  Clock,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { branchService } from "../../services/branch.service";
import StaffAvailabilityModal from "../../components/StaffAvailabilityModal";

const AdminBookings: React.FC = () => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [availableStaff, setAvailableStaff] = useState<any[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState("");
  const [showStaffModal, setShowStaffModal] = useState(false);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const res = await adminService.getAllBookings();
      // Sắp xếp theo ngày mới nhất lên đầu
      const sorted = (res.data || []).sort(
        (a: any, b: any) =>
          new Date(b.ngay).getTime() - new Date(a.ngay).getTime()
      );
      setBookings(sorted);
    } catch (error) {
      console.error("Load bookings error:", error);
      toast.error("Không thể tải lịch hẹn");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await adminService.updateBookingStatus(id, status);
      toast.success(`Đã cập nhật trạng thái thành "${getStatusText(status)}"`);
      loadBookings();
    } catch (error) {
      toast.error("Cập nhật thất bại");
    }
  };

  const handleConfirmBooking = async (bookingId: number) => {
    try {
      await api.put(`/admin/bookings/${bookingId}/confirm`);
      toast.success("Đã xác nhận lịch hẹn");
      loadBookings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Xác nhận thất bại");
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <AlertCircle size={16} className="text-amber-600" />;
      case "CONFIRMED":
        return <CheckCircle size={16} className="text-blue-600" />;
      case "COMPLETED":
        return <CheckCircle size={16} className="text-green-600" />;
      case "CANCELLED":
        return <XCircle size={16} className="text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING":
        return "Chờ xác nhận";
      case "CONFIRMED":
        return "Đã xác nhận";
      case "COMPLETED":
        return "Hoàn thành";
      case "CANCELLED":
        return "Đã hủy";
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-amber-50 text-amber-700";
      case "CONFIRMED":
        return "bg-blue-50 text-blue-700";
      case "COMPLETED":
        return "bg-green-50 text-green-700";
      case "CANCELLED":
        return "bg-red-50 text-red-700";
      default:
        return "bg-gray-50 text-gray-700";
    }
  };

  const loadAvailableStaff = async (
    branchId: number,
    serviceId: number,
    date: string,
    currentBookingId: number
  ) => {
    try {
      const formattedDate = date.split("T")[0];
      const res = await branchService.getAvailableStaffByDate(
        branchId,
        serviceId,
        formattedDate
      );
      let staffList = res.data || [];
      setAvailableStaff(staffList);
      if (staffList.length === 0) {
        toast.error("Không có nhân viên nào rảnh và có kỹ năng phù hợp");
      }
    } catch (error: any) {
      console.error("Load staff error:", error);
      toast.error(
        error.response?.data?.message || "Không thể tải danh sách nhân viên"
      );
    }
  };

  const handleReassign = async () => {
    if (!selectedStaffId) {
      toast.error("Vui lòng chọn nhân viên");
      return;
    }
    try {
      await api.put(`/admin/bookings/${selectedBooking.id}/reassign`, {
        nhan_vien_id: parseInt(selectedStaffId),
      });
      toast.success("Đã phân công lại nhân viên");
      setShowReassignModal(false);
      setSelectedStaffId("");
      loadBookings();
    } catch (error) {
      toast.error("Phân công thất bại");
    }
  };

  const handleViewStaffAvailability = (booking: any) => {
    setSelectedBooking(booking);
    setShowStaffModal(true);
  };

  const handleSelectStaffFromModal = (staffId: number) => {
    setSelectedStaffId(staffId.toString());
    // Tự động mở modal phân công lại sau khi chọn nhân viên
    setShowReassignModal(true);
  };

  // Lọc bookings theo từ khóa và trạng thái
  const filteredBookings = bookings.filter((b: any) => {
    const matchesSearch =
      b.khachhang?.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.ma_lich_hen?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || b.trang_thai === statusFilter;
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
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">
            Quản lý lịch hẹn
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Quản lý và xác nhận lịch hẹn
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên khách hoặc mã lịch..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <select
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="PENDING">Chờ xác nhận</option>
              <option value="CONFIRMED">Đã xác nhận</option>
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
            <div
              key={booking.id}
              className="bg-white rounded-2xl shadow-sm p-6"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
                    <Calendar size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-500 text-sm">
                      Mã: {booking.ma_lich_hen}
                    </p>
                    <h3 className="font-semibold text-stone-800">
                      {booking.khachhang?.ho_ten}
                    </h3>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-xl text-sm font-medium flex items-center gap-1 ${getStatusColor(
                      booking.trang_thai
                    )}`}
                  >
                    {getStatusIcon(booking.trang_thai)}
                    {getStatusText(booking.trang_thai)}
                  </span>
                </div>
              </div>

              {/* Thông tin chi tiết: thêm cột Nhân viên */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-3 border-t border-b border-gray-100">
                <div className="flex items-center gap-2 text-gray-600">
                  <Scissors size={16} />
                  <span className="text-sm">{booking.dichvu?.ten_dich_vu}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin size={16} />
                  <span className="text-sm">
                    {booking.chinhanh?.ten_chi_nhanh}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <User size={16} />
                  <span className="text-sm">
                    {booking.nhanvien?.ho_ten || "Chưa phân công"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar size={16} />
                  <span className="text-sm">
                    {format(new Date(booking.ngay), "dd/MM/yyyy")}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-2">
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock size={16} />
                  <span className="text-sm">
                    {booking.gio_bat_dau} - {booking.gio_ket_thuc}
                  </span>
                </div>
              </div>

              {/* Trạng thái thanh toán */}
              {booking.hoadon && (
                <div className="mt-2 text-xs">
                  <span
                    className={`px-2 py-1 rounded-full ${
                      booking.hoadon.trang_thai === "PAID"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {booking.hoadon.trang_thai === "PAID"
                      ? "💰 Đã thanh toán"
                      : "⏳ Chưa thanh toán"}
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-4 flex gap-2 flex-wrap">
                {booking.trang_thai === "PENDING" && (
                  <>
                    {booking.hoadon?.trang_thai === "PAID" && (
                      <button
                        onClick={() => handleConfirmBooking(booking.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm flex items-center gap-1"
                      >
                        <CheckCircle size={16} /> Xác nhận (đã thanh toán)
                      </button>
                    )}
                    {booking.hoadon?.trang_thai !== "PAID" && (
                      <button
                        onClick={() =>
                          handleUpdateStatus(booking.id, "CONFIRMED")
                        }
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm flex items-center gap-1"
                      >
                        <CheckCircle size={16} /> Xác nhận lịch
                      </button>
                    )}
                    <button
                      onClick={() =>
                        handleUpdateStatus(booking.id, "CANCELLED")
                      }
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm flex items-center gap-1"
                    >
                      <XCircle size={16} /> Từ chối
                    </button>
                  </>
                )}
                {booking.trang_thai === "CONFIRMED" && (
                  <button
                    onClick={() => handleUpdateStatus(booking.id, "COMPLETED")}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm flex items-center gap-1"
                  >
                    <CheckCircle size={16} /> Hoàn thành
                  </button>
                )}

                <button
                  onClick={() => {
                    setSelectedBooking(booking);
                    loadAvailableStaff(
                      booking.chi_nhanh_id,
                      booking.dich_vu_id,
                      booking.ngay,
                      booking.id
                    );
                    setShowReassignModal(true);
                  }}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm flex items-center gap-1"
                >
                  <User size={16} /> Phân công lại
                </button>

                {/* Nút xem nhân viên rảnh - mới thêm */}
                <button
                  onClick={() => handleViewStaffAvailability(booking)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm flex items-center gap-1"
                >
                  <User size={16} /> Xem nhân viên rảnh
                </button>
              </div>

              {booking.ghi_chu && (
                <div className="mt-3 p-2 bg-gray-50 rounded-lg text-sm text-gray-500">
                  📝 Ghi chú: {booking.ghi_chu}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal StaffAvailability */}
      {showStaffModal && selectedBooking && (
        <StaffAvailabilityModal
          isOpen={showStaffModal}
          onClose={() => setShowStaffModal(false)}
          branchId={selectedBooking.chi_nhanh_id}
          serviceId={selectedBooking.dich_vu_id}
          date={selectedBooking.ngay}
          currentBookingId={selectedBooking.id}
          onSelectStaff={handleSelectStaffFromModal}
        />
      )}

      {/* Modal Reassign (phân công lại) */}
      {showReassignModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">Phân công lại nhân viên</h3>
            <p className="text-sm text-gray-500 mb-3">
              Lịch hẹn: {selectedBooking?.dichvu?.ten_dich_vu} -{" "}
              {selectedBooking?.khachhang?.ho_ten}
            </p>
            <select
              className="w-full p-3 border rounded-xl mb-4"
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
            >
              <option value="">Chọn nhân viên</option>
              {availableStaff.map((staff: any) => (
                <option key={staff.id} value={staff.id}>
                  {staff.ho_ten} - {staff.chuc_vu || "Nhân viên"}
                </option>
              ))}
            </select>
            <div className="flex gap-3">
              <button
                onClick={handleReassign}
                className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition"
              >
                Xác nhận
              </button>
              <button
                onClick={() => {
                  setShowReassignModal(false);
                  setSelectedStaffId("");
                }}
                className="flex-1 bg-gray-200 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;