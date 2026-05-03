import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { serviceService } from "../services/service.service";
import { bookingService } from "../services/booking.service";
import { toast } from "react-hot-toast";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Scissors,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Flower2,
  AlertCircle,
  CreditCard,
  Heart,
  Building2,
  Loader2,
  Star,
  ChevronRight,
  Gift,
  Zap,
  TrendingUp,
  QrCode,
  X,
  Download,
} from "lucide-react";
import api from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { QRCodeSVG } from "qrcode.react";

// ============================================
// INTERFACES
// ============================================
interface ServiceType {
  id: number;
  ten_dich_vu: string;
  gia: number;
  thoi_gian: number;
  mo_ta: string;
}

interface BranchType {
  id: number;
  ten_chi_nhanh: string;
  dia_chi: string;
  sdt: string;
}

interface CartItem {
  dich_vu_id: number;
  ten_dich_vu: string;
  gia: number;
  thoi_gian: number;
  mo_ta?: string;
}

const BookingPage: React.FC = () => {
  const { user } = useAuth();
  const {
    groupId,
    clearCart,
    items: cartItems,
    totalItems,
    totalPrice: cartTotalPrice,
    totalTime: cartTotalTime,
  } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // Lấy dữ liệu từ ServiceDetailPage (nếu chọn 1 dịch vụ)
  const { selectedService: preselectedService } = location.state || {};

  // State cho các bước đặt lịch
  const [step, setStep] = useState(1);
  const [services, setServices] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [availableVouchers, setAvailableVouchers] = useState<any[]>([]);

  // State cho lựa chọn của người dùng
  const [selectedService, setSelectedService] = useState<any>(
    preselectedService || null
  );
  const [selectedBranch, setSelectedBranch] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [slotsData, setSlotsData] = useState<any[]>([]);
  const [smartSuggestion, setSmartSuggestion] = useState<any>(null);
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<string>("CASH");
  const [applyingVoucher, setApplyingVoucher] = useState(false);
  
  // QR Code state (chỉ QR đặt lịch nhanh)
  const [showBookingQR, setShowBookingQR] = useState(false);

  // Loading states
  const [loadingServices, setLoadingServices] = useState(false);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // AI: Gợi ý dịch vụ cá nhân hóa
  const [personalizedSuggestions, setPersonalizedSuggestions] = useState<any[]>(
    []
  );
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Voucher state
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherDiscount, setVoucherDiscount] = useState(0);
  const [voucherApplied, setVoucherApplied] = useState(false);
  const [voucherInfo, setVoucherInfo] = useState<any>(null);

  const today = new Date();
  const availableDates = Array.from({ length: 14 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    return date;
  });

  // Xác định chế độ đặt lịch: nhiều dịch vụ (giỏ hàng) hay 1 dịch vụ
  const isMultiBooking = cartItems.length > 0 && !preselectedService;

  // Tính tổng giá và thời gian nếu có giỏ hàng
  const totalCartPrice = cartItems.reduce(
    (sum, item) => sum + (item.gia || 0),
    0
  );
  const totalCartTime = Math.max(
    ...cartItems.map((item) => item.thoi_gian || 0),
    0
  );

  // Giá cuối cùng sau giảm giá
  const finalPrice = isMultiBooking
    ? totalCartPrice - voucherDiscount
    : (selectedService?.gia || 0) - voucherDiscount;

  // ============================================
  // LOAD INITIAL DATA
  // ============================================
  useEffect(() => {
    if (preselectedService) {
      setSelectedService(preselectedService);
      setStep(2);
    } else if (cartItems.length > 0) {
      setStep(2);
    }
  }, [preselectedService, cartItems]);

  useEffect(() => {
    if (!preselectedService && cartItems.length === 0) {
      loadServices();
      loadBranches();
      loadPersonalizedSuggestions();
    } else {
      loadBranches();
      loadPersonalizedSuggestions();
    }
  }, []);

  const loadServices = async () => {
    setLoadingServices(true);
    try {
      const res = await serviceService.getAll();
      setServices(res.data || []);
    } catch (error) {
      toast.error("Không thể tải danh sách dịch vụ");
    } finally {
      setLoadingServices(false);
    }
  };

  const loadBranches = async () => {
    setLoadingBranches(true);
    try {
      const res = await bookingService.getAllBranches();
      let branchesList = res?.data?.data || res?.data || res || [];
      setBranches(branchesList);
    } catch (error) {
      console.error("Load branches error:", error);
      toast.error("Không thể tải danh sách chi nhánh");
    } finally {
      setLoadingBranches(false);
    }
  };

  const loadPersonalizedSuggestions = async () => {
    if (!user) return;
    try {
      const res = await api.get("/customer/recommendations");
      setPersonalizedSuggestions(res.data?.data || []);
      if (res.data?.data?.length > 0) setShowSuggestions(true);
    } catch (error) {
      console.error("Load personalized suggestions error:", error);
    }
  };

  // ============================================
  // LOAD AVAILABLE TIME SLOTS
  // ============================================
  const loadAvailableTimes = async (
    branchId: number,
    serviceId: number,
    date: string
  ) => {
    setLoadingTimes(true);
    try {
      const res = await api.get("/bookings/available-times", {
        params: { dich_vu_id: serviceId, chi_nhanh_id: branchId, ngay: date },
      });
      setAvailableTimes(res.data?.data || []);
      setSlotsData(res.data?.slots || []);
      if (res.data?.smartSuggestion)
        setSmartSuggestion(res.data.smartSuggestion);
    } catch (error) {
      console.error("Load times error:", error);
      toast.error("Không thể tải khung giờ trống");
      setAvailableTimes([]);
    } finally {
      setLoadingTimes(false);
    }
  };

  // ============================================
  // VOUCHER
  // ============================================
  const loadAvailableVouchers = async () => {
    if (!selectedService && !isMultiBooking) return;
    try {
      const serviceId = isMultiBooking ? undefined : selectedService?.id;
      const params = serviceId ? { service_id: serviceId } : {};
      const res = await api.get("/vouchers/available", { params });
      setAvailableVouchers(res.data?.data || []);
    } catch (error) {
      console.error("Load vouchers error:", error);
    }
  };

  useEffect(() => {
    loadAvailableVouchers();
  }, [selectedService, isMultiBooking]);

  const applyVoucher = async () => {
    const code = voucherCode.trim();
    if (!code) {
      toast.error("Vui lòng nhập mã voucher");
      return;
    }
    if (applyingVoucher) return;
    setApplyingVoucher(true);
    try {
      const totalAmount = isMultiBooking
        ? totalCartPrice
        : selectedService?.gia;
      const res = await api.post("/vouchers/apply", {
        code: code,
        service_id: isMultiBooking ? undefined : selectedService?.id,
        total_amount: totalAmount,
      });
      if (res.data.success) {
        const discount = res.data.discount;
        setVoucherDiscount(discount);
        setVoucherApplied(true);
        setVoucherInfo(res.data.voucher);
        toast.success(
          `✅ Áp dụng thành công! Mã ${code.toUpperCase()} giảm ${discount.toLocaleString()}đ`
        );
      } else {
        toast.error(res.data.message || "Mã voucher không hợp lệ");
        setVoucherCode("");
      }
    } catch (error: any) {
      const msg = error.response?.data?.message;
      toast.error(msg || "Không thể áp dụng mã voucher. Vui lòng thử lại.");
      setVoucherCode("");
    } finally {
      setApplyingVoucher(false);
    }
  };

  const removeVoucher = () => {
    setVoucherCode("");
    setVoucherDiscount(0);
    setVoucherApplied(false);
    setVoucherInfo(null);
    toast.success("Đã xóa mã giảm giá");
  };

  // ============================================
  // HANDLE SELECTION
  // ============================================
  const handleSelectService = (service: any) => {
    setSelectedService(service);
    setStep(2);
  };

  const handleSelectBranch = async (branch: any) => {
    setSelectedBranch(branch);
    const todayStr = new Date().toISOString().split("T")[0];
    const dateToUse = selectedDate || todayStr;

    if (isMultiBooking && cartItems.length > 0) {
      const firstServiceId = cartItems[0].dich_vu_id;
      await loadAvailableTimes(branch.id, firstServiceId, dateToUse);
    } else if (selectedService) {
      await loadAvailableTimes(branch.id, selectedService.id, dateToUse);
    }
    setStep(3);
  };

  const handleDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = e.target.value;
    setSelectedDate(date);
    setSelectedTime("");
    setSmartSuggestion(null);
    setAvailableTimes([]);
    if (selectedBranch) {
      const serviceId = isMultiBooking
        ? cartItems[0]?.dich_vu_id
        : selectedService?.id;
      if (serviceId) {
        await loadAvailableTimes(selectedBranch.id, serviceId, date);
      }
    }
  };

  const isTimeSlotPassed = (time: string, duration: number): boolean => {
    if (!selectedDate) return false;
    const now = new Date();
    const slotDateTime = new Date(`${selectedDate}T${time}:00`);
    const slotEndTime = new Date(slotDateTime.getTime() + duration * 60000);
    return slotEndTime <= now;
  };

  const handleTimeSelect = (time: string) => {
    const duration = isMultiBooking
      ? totalCartTime
      : selectedService?.thoi_gian || 60;
    if (isTimeSlotPassed(time, duration)) {
      toast.error("Khung giờ này đã qua, vui lòng chọn giờ khác.");
      return;
    }
    setSelectedTime(time);
    setStep(4);
  };

  // ============================================
  // SUBMIT BOOKING
  // ============================================
  const handleBooking = async () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để đặt lịch");
      navigate("/login");
      return;
    }

    if (
      (!selectedService && !isMultiBooking) ||
      !selectedBranch ||
      !selectedDate ||
      !selectedTime
    ) {
      toast.error("Vui lòng chọn đầy đủ thông tin");
      return;
    }

    setSubmitting(true);

    try {
      if (isMultiBooking && cartItems.length > 0) {
        const bookingPromises = cartItems.map((item) =>
          bookingService.create({
            dich_vu_id: item.dich_vu_id,
            chi_nhanh_id: selectedBranch.id,
            ngay: selectedDate,
            gio_bat_dau: selectedTime,
            ghi_chu: note,
            voucher_code: voucherApplied ? voucherCode : undefined,
            payment_method: paymentMethod,
            group_id: groupId,
          })
        );

        const results = await Promise.all(bookingPromises);
        const successResults = results.filter((r) => r.success);

        if (successResults.length > 0) {
          toast.success(
            `Đặt thành công ${successResults.length}/${cartItems.length} dịch vụ`
          );
          clearCart();
          navigate("/my-bookings");
        } else {
          toast.error("Đặt lịch thất bại");
        }
      } else {
        const bookingData = {
          dich_vu_id: selectedService.id,
          chi_nhanh_id: selectedBranch.id,
          ngay: selectedDate,
          gio_bat_dau: selectedTime,
          ghi_chu: note,
          voucher_code: voucherApplied ? voucherCode : undefined,
          payment_method: paymentMethod,
        };

        const response = await bookingService.create(bookingData);
        if (response.success) {
          const { booking, invoice, paymentUrl } = response.data;
          localStorage.setItem("last_booking_id", booking.id.toString());

          if (paymentMethod === "CASH") {
            toast.success("Đặt lịch thành công! Vui lòng thanh toán tại quầy.");
            navigate("/my-bookings");
          } else if (paymentMethod === "MOMO" || paymentMethod === "VNPAY") {
            if (paymentUrl) {
              window.location.href = paymentUrl;
            } else {
              navigate(`/payment/${booking.id}`, {
                state: {
                  booking,
                  invoice,
                  amount: invoice?.thanh_tien || selectedService?.gia,
                },
              });
            }
          }
        } else {
          toast.error(response.message || "Đặt lịch thất bại");
        }
      }
    } catch (error: any) {
      console.error("Booking error:", error);
      if (error.response?.data?.message?.includes("trùng lịch")) {
        toast.error("Khung giờ này vừa có người đặt! Vui lòng chọn lại.");
        const serviceId = isMultiBooking
          ? cartItems[0]?.dich_vu_id
          : selectedService?.id;
        if (selectedBranch && serviceId && selectedDate) {
          await loadAvailableTimes(selectedBranch.id, serviceId, selectedDate);
        }
      } else {
        toast.error(error.response?.data?.message || "Đặt lịch thất bại");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-white to-amber-50/20">
      {/* Hero Banner */}
      <div className="relative bg-gradient-to-r from-amber-700 via-amber-600 to-orange-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl"></div>
        <div className="container-custom relative py-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur rounded-2xl mb-4 shadow-lg">
              <Calendar className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-light mb-3">
              {isMultiBooking ? "Đặt lịch nhiều dịch vụ" : "Đặt lịch dịch vụ"}
            </h1>
            <div className="w-24 h-1 bg-amber-300 mx-auto rounded-full mb-4"></div>
            <p className="text-amber-100 max-w-2xl mx-auto">
              {isMultiBooking
                ? `Bạn đang đặt ${cartItems.length} dịch vụ. Tổng thời gian dự kiến: ${totalCartTime} phút`
                : "Trải nghiệm dịch vụ làm đẹp chuyên nghiệp với quy trình đặt lịch nhanh chóng và tiện lợi"}
            </p>
          </motion.div>
        </div>
        <svg
          className="absolute bottom-0 left-0 w-full"
          viewBox="0 0 1440 48"
          fill="none"
        >
          <path
            d="M0 48L1440 48L1440 0C1440 0 1320 24 720 24C120 24 0 0 0 0L0 48Z"
            fill="#fefaf5"
          />
        </svg>
      </div>

      <div className="container-custom -mt-8 relative z-10 pb-16">
        {/* AI: Gợi ý cá nhân hóa */}
        <AnimatePresence>
          {showSuggestions &&
            personalizedSuggestions.length > 0 &&
            !preselectedService &&
            cartItems.length === 0 &&
            step === 1 && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto mb-8"
              >
                <div className="bg-gradient-to-r from-purple-50 via-pink-50 to-rose-50 rounded-2xl p-5 border border-purple-100 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                        <Sparkles size={16} className="text-white" />
                      </div>
                      <h3 className="font-semibold text-purple-700">
                        Dành riêng cho bạn
                      </h3>
                    </div>
                    <button
                      onClick={() => setShowSuggestions(false)}
                      className="text-xs text-gray-400 hover:text-gray-600"
                    >
                      Ẩn
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {personalizedSuggestions.map(
                      (service: any, idx: number) => (
                        <motion.button
                          key={service.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.1 }}
                          onClick={() => handleSelectService(service)}
                          className="group flex items-center gap-3 px-4 py-2.5 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
                        >
                          <div className="w-8 h-8 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center">
                            <Heart size={14} className="text-amber-600" />
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-medium text-stone-800 group-hover:text-amber-600 transition">
                              {service.ten_dich_vu}
                            </p>
                            <p className="text-xs text-gray-400">
                              {service.gia?.toLocaleString()}đ
                            </p>
                          </div>
                          <ChevronRight
                            size={16}
                            className="text-gray-300 group-hover:text-amber-500 group-hover:translate-x-0.5 transition"
                          />
                        </motion.button>
                      )
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
                    <TrendingUp size={12} /> Dựa trên lịch sử đặt lịch của bạn
                  </p>
                </div>
              </motion.div>
            )}
        </AnimatePresence>

        {/* Progress Steps */}
        <div className="max-w-3xl mx-auto mb-12">
          <div className="flex justify-between items-center">
            {[
              { step: 1, icon: Scissors, label: "Dịch vụ" },
              { step: 2, icon: Building2, label: "Chi nhánh" },
              { step: 3, icon: Clock, label: "Thời gian" },
              { step: 4, icon: CheckCircle, label: "Xác nhận" },
            ].map((item) => (
              <div key={item.step} className="flex-1 text-center">
                <div className="relative">
                  <div
                    className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center transition-all duration-300 ${
                      step > item.step
                        ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg"
                        : step === item.step
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg ring-4 ring-amber-200"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {step > item.step ? (
                      <CheckCircle size={20} />
                    ) : (
                      <item.icon size={20} />
                    )}
                  </div>
                  {item.step < 4 && (
                    <div
                      className={`absolute top-6 left-1/2 w-full h-0.5 -z-10 transition-all duration-500 ${
                        step > item.step
                          ? "bg-gradient-to-r from-amber-500 to-green-500"
                          : "bg-gray-200"
                      }`}
                      style={{
                        width: "calc(100% - 3rem)",
                        left: "calc(50% + 1.5rem)",
                      }}
                    />
                  )}
                </div>
                <div className="text-xs mt-2 font-medium">
                  <span
                    className={
                      step === item.step ? "text-amber-600" : "text-gray-400"
                    }
                  >
                    {item.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {/* Step 1: Dịch vụ */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {loadingServices ? (
                <div className="col-span-full flex justify-center py-20">
                  <Loader2 size={48} className="animate-spin text-amber-600" />
                </div>
              ) : (
                services.map((service: any, idx: number) => (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    whileHover={{ y: -4 }}
                    className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 hover:border-amber-200"
                    onClick={() => handleSelectService(service)}
                  >
                    <div className="relative h-44 overflow-hidden bg-gradient-to-br from-amber-100 to-amber-50">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Scissors
                          size={56}
                          className="text-amber-400/40 group-hover:scale-110 transition duration-500"
                        />
                      </div>
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur rounded-full px-2 py-1 text-xs font-medium text-amber-600 shadow-sm">
                        {service.thoi_gian} phút
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-semibold text-stone-800 mb-2 group-hover:text-amber-600 transition line-clamp-1">
                        {service.ten_dich_vu}
                      </h3>
                      <p className="text-gray-500 text-sm line-clamp-2 mb-3">
                        {service.mo_ta}
                      </p>
                      <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                        <div>
                          <span className="text-2xl font-bold text-amber-600">
                            {service.gia?.toLocaleString()}đ
                          </span>
                          <span className="text-xs text-gray-400 ml-1">
                            / liệu trình
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-500 group-hover:translate-x-1 transition">
                          <span className="text-sm">Chọn</span>
                          <ChevronRight size={16} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}

          {/* Step 2: Chi nhánh */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl mx-auto"
            >
              {loadingBranches ? (
                <div className="col-span-full flex justify-center py-20">
                  <Loader2 size={48} className="animate-spin text-amber-600" />
                </div>
              ) : (
                branches.map((branch: any, idx: number) => (
                  <motion.div
                    key={branch.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    whileHover={{ y: -4 }}
                    className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden border border-gray-100 hover:border-amber-200"
                    onClick={() => handleSelectBranch(branch)}
                  >
                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center group-hover:scale-105 transition">
                          <Building2 size={26} className="text-amber-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-stone-800 mb-1 group-hover:text-amber-600 transition">
                            {branch.ten_chi_nhanh}
                          </h3>
                          <p className="text-gray-500 text-sm line-clamp-2">
                            {branch.dia_chi}
                          </p>
                          {branch.sdt && (
                            <p className="text-gray-400 text-xs mt-2 flex items-center gap-1">
                              📞 {branch.sdt}
                            </p>
                          )}
                        </div>
                        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center group-hover:bg-amber-600 transition">
                          <ChevronRight
                            size={16}
                            className="text-amber-600 group-hover:text-white transition"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}

          {/* Step 3: Chọn thời gian */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-2xl mx-auto space-y-5"
            >
              {/* Date Selection */}
              <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
                <div className="flex items-center gap-3 mb-5 pb-3 border-b border-gray-100">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center">
                    <Calendar size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-stone-800">Chọn ngày</h3>
                    <p className="text-xs text-gray-400">
                      Chọn ngày bạn muốn sử dụng dịch vụ
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {availableDates.map((date) => {
                    const dateStr = date.toISOString().split("T")[0];
                    const isSelected = selectedDate === dateStr;
                    const isToday =
                      date.toDateString() === today.toDateString();
                    const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
                    return (
                      <button
                        key={dateStr}
                        onClick={() => {
                          setSelectedDate(dateStr);
                          setSelectedTime("");
                          setSmartSuggestion(null);
                          setAvailableTimes([]);
                          if (selectedBranch) {
                            const serviceId = isMultiBooking
                              ? cartItems[0]?.dich_vu_id
                              : selectedService?.id;
                            if (serviceId) {
                              loadAvailableTimes(
                                selectedBranch.id,
                                serviceId,
                                dateStr
                              );
                            }
                          }
                        }}
                        className={`p-3 rounded-xl text-center transition-all duration-200 ${
                          isSelected
                            ? "bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md scale-105"
                            : "bg-stone-50 text-gray-600 hover:bg-amber-100 hover:text-amber-700"
                        }`}
                      >
                        <div className="text-xs font-medium">
                          {dayNames[date.getDay()]}
                        </div>
                        <div className="text-lg font-bold">
                          {date.getDate()}
                        </div>
                        {isToday && (
                          <div className="text-[10px] opacity-70">Hôm nay</div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedDate && (
                <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
                  <div className="flex items-center gap-3 mb-5 pb-3 border-b border-gray-100">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center">
                      <Clock size={20} className="text-amber-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-stone-800">Chọn giờ</h3>
                      <p className="text-xs text-gray-400">
                        Các khung giờ trống trong ngày
                      </p>
                    </div>
                  </div>

                  {/* AI Smart Suggestion */}
                  {smartSuggestion && smartSuggestion.suggestion && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mb-5 p-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center">
                          <Zap size={14} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-amber-800 font-medium">
                            ✨{" "}
                            {smartSuggestion.message ||
                              "Đây là khung giờ lý tưởng, ít người đặt!"}
                          </p>
                          <button
                            onClick={() =>
                              handleTimeSelect(smartSuggestion.suggestion)
                            }
                            className="text-xs text-amber-700 font-medium mt-2 hover:text-amber-900 transition flex items-center gap-1"
                          >
                            Chọn {smartSuggestion.suggestion}{" "}
                            <ChevronRight size={12} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {loadingTimes ? (
                    <div className="flex justify-center py-12">
                      <Loader2
                        size={32}
                        className="animate-spin text-amber-600"
                      />
                    </div>
                  ) : availableTimes.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Clock size={24} className="text-gray-400" />
                      </div>
                      <p className="text-gray-400">
                        Không có khung giờ trống trong ngày này
                      </p>
                      <button
                        onClick={() => setSelectedDate("")}
                        className="mt-3 text-amber-600 hover:underline text-sm font-medium"
                      >
                        Chọn ngày khác
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                        {availableTimes.map((time: string) => {
                          const slotInfo = slotsData.find(
                            (s: any) => s.time === time
                          );
                          const availableCount =
                            slotInfo?.availableStaffCount || 0;
                          const isPeak = slotInfo?.isPeak || false;
                          const duration = isMultiBooking
                            ? totalCartTime
                            : selectedService?.thoi_gian || 60;
                          const isPassed = isTimeSlotPassed(time, duration);
                          let statusColor = "";
                          let badgeText = "";
                          let disabled = false;

                          if (isPassed) {
                            disabled = true;
                            statusColor =
                              "bg-gray-200 text-gray-400 cursor-not-allowed";
                            badgeText = "Đã qua";
                          } else if (availableCount === 0) {
                            disabled = true;
                            statusColor =
                              "bg-red-100 text-red-400 border-red-200 cursor-not-allowed";
                            badgeText = "Hết slot";
                          } else if (availableCount === 1) {
                            statusColor =
                              "bg-red-100 text-red-700 border-red-300 hover:bg-red-200";
                            badgeText = "⚠️ Còn 1 slot";
                          } else if (availableCount === 2) {
                            statusColor =
                              "bg-yellow-100 text-yellow-700 border-yellow-300 hover:bg-yellow-200";
                            badgeText = "🟡 Còn ít chỗ";
                          } else {
                            statusColor =
                              "bg-stone-100 text-gray-600 hover:bg-amber-100";
                          }

                          return (
                            <button
                              key={time}
                              disabled={disabled}
                              className={`py-3 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                                selectedTime === time && !disabled
                                  ? "bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md"
                                  : statusColor
                              }`}
                              onClick={() =>
                                !disabled && handleTimeSelect(time)
                              }
                            >
                              {time}
                              {badgeText && selectedTime !== time && (
                                <span className="absolute -top-2 -right-2 text-[10px] bg-red-500 text-white px-1.5 py-0.5 rounded-full whitespace-nowrap">
                                  {badgeText}
                                </span>
                              )}
                              {isPeak && selectedTime !== time && !disabled && (
                                <span className="block text-[10px] opacity-70">
                                  🔴 Cao điểm
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {selectedTime && (
                        <button
                          className="w-full mt-6 bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3.5 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
                          onClick={() => setStep(4)}
                        >
                          <span>Tiếp tục</span>
                          <ArrowRight size={18} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Step 4: Xác nhận */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                      <Flower2 size={22} className="text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-white">
                        Xác nhận đặt lịch
                      </h2>
                      <p className="text-amber-100 text-sm">
                        Vui lòng kiểm tra lại thông tin trước khi xác nhận
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4 bg-gradient-to-br from-white to-amber-50/20">
                  {/* Dịch vụ */}
                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-500 flex items-center gap-2">
                      <Scissors size={16} /> Dịch vụ:
                    </span>
                    <div className="text-right">
                      {isMultiBooking ? (
                        cartItems.map((item, idx) => (
                          <div
                            key={idx}
                            className="text-stone-800 font-medium text-sm mb-1"
                          >
                            {item.ten_dich_vu} - {item.gia?.toLocaleString()}đ
                          </div>
                        ))
                      ) : (
                        <span className="font-semibold text-stone-800">
                          {selectedService?.ten_dich_vu}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-500 flex items-center gap-2">
                      <Building2 size={16} /> Chi nhánh:
                    </span>
                    <span className="font-semibold text-stone-800">
                      {selectedBranch?.ten_chi_nhanh}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-500 flex items-center gap-2">
                      <Calendar size={16} /> Thời gian:
                    </span>
                    <span className="font-semibold text-amber-600">
                      {new Date(selectedDate).toLocaleDateString("vi-VN", {
                        weekday: "long",
                        day: "numeric",
                        month: "numeric",
                      })}{" "}
                      - {selectedTime}
                    </span>
                  </div>

                  {/* Payment Method Section */}
                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-500 flex items-center gap-2">
                      <CreditCard size={16} /> Thanh toán:
                    </span>
                    <div className="flex gap-2">
                      {["CASH", "MOMO", "VNPAY"].map((method) => (
                        <button
                          key={method}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            paymentMethod === method
                              ? "bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md"
                              : "bg-gray-100 text-gray-600 hover:bg-amber-100"
                          }`}
                          onClick={() => setPaymentMethod(method)}
                        >
                          {method === "CASH" && "💵 Tiền mặt"}
                          {method === "MOMO" && "🟣 MOMO"}
                          {method === "VNPAY" && "🏦 VNPAY"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Voucher Section */}
                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-500 flex items-center gap-2">
                      <Gift size={16} /> Mã giảm giá:
                    </span>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex gap-2">
                        {!voucherApplied ? (
                          <>
                            <input
                              type="text"
                              placeholder="Nhập mã voucher"
                              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm w-36 focus:ring-2 focus:ring-amber-500"
                              value={voucherCode}
                              onChange={(e) =>
                                setVoucherCode(e.target.value.toUpperCase())
                              }
                            />
                            <button
                              onClick={applyVoucher}
                              disabled={applyingVoucher}
                              className="px-3 py-1.5 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-lg text-sm hover:shadow-md transition disabled:opacity-50"
                            >
                              {applyingVoucher ? "Đang áp dụng..." : "Áp dụng"}
                            </button>
                          </>
                        ) : (
                          <div className="flex items-center gap-2 bg-green-50 px-3 py-1.5 rounded-lg">
                            <span className="text-green-600 text-sm">
                              -{voucherDiscount.toLocaleString()}đ
                            </span>
                            <button
                              onClick={removeVoucher}
                              className="text-red-500 text-xs hover:underline"
                            >
                              Xóa
                            </button>
                          </div>
                        )}
                      </div>
                      {availableVouchers.length > 0 && !voucherApplied && (
                        <div className="mt-1">
                          <p className="text-xs text-gray-500 mb-1">
                            🎁 Gợi ý mã:
                          </p>
                          <div className="flex flex-wrap gap-2 justify-end">
                            {availableVouchers.map((v) => (
                              <button
                                key={v.id}
                                onClick={() => {
                                  setVoucherCode(v.ma_voucher);
                                  applyVoucher();
                                }}
                                className="px-2 py-1 bg-gray-100 rounded-md text-xs hover:bg-amber-100 transition"
                              >
                                {v.ma_voucher}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Total Price */}
                  <div className="flex justify-between items-center py-4 bg-amber-50 rounded-xl px-4 -mx-2">
                    <span className="text-gray-700 font-medium">
                      Tổng tiền:
                    </span>
                    <div>
                      {voucherDiscount > 0 && (
                        <span className="text-gray-400 line-through text-sm mr-2">
                          {isMultiBooking
                            ? totalCartPrice?.toLocaleString()
                            : selectedService?.gia?.toLocaleString()}
                          đ
                        </span>
                      )}
                      <span className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-amber-700 bg-clip-text text-transparent">
                        {finalPrice.toLocaleString()}đ
                      </span>
                    </div>
                  </div>
                </div>

                {/* Note */}
                <div className="px-6 pb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <AlertCircle size={14} /> Ghi chú thêm
                  </label>
                  <textarea
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500"
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Yêu cầu thêm về dịch vụ (ví dụ: da nhạy cảm, ưu tiên nhân viên nữ...)"
                  />
                </div>

                {/* Actions */}
                <div className="p-6 bg-stone-50 flex gap-3">
                  <button
                    onClick={() => setStep(3)}
                    className="flex-1 bg-white text-gray-600 py-3 rounded-xl font-medium hover:bg-gray-100 transition border border-gray-200 flex items-center justify-center gap-2"
                  >
                    <ArrowRight size={16} className="rotate-180" /> Quay lại
                  </button>
                  <button
                    onClick={handleBooking}
                    disabled={submitting}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <CreditCard size={18} />
                    )}
                    {submitting ? "Đang xử lý..." : "Xác nhận đặt lịch"}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mã QR đặt lịch nhanh - Modal */}
      {showBookingQR && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-xl font-bold text-stone-800">
                  📱 Mã QR đặt lịch nhanh
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Quét mã để đặt lịch ngay trên điện thoại
                </p>
              </div>
              <button
                onClick={() => setShowBookingQR(false)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            <div className="text-center">
              <div className="bg-white p-4 rounded-xl inline-block mx-auto border border-gray-200">
                <QRCodeSVG
                  value={`${window.location.origin}/booking`}
                  size={220}
                  bgColor="#ffffff"
                  fgColor="#d97706"
                  level="H"
                  includeMargin={true}
                />
              </div>
              <p className="text-xs text-gray-500 mt-4">
                Quét mã QR bằng camera điện thoại để mở trang đặt lịch
              </p>
              <button
                onClick={() => {
                  const canvas = document.querySelector(
                    "#qr-code-canvas"
                  ) as HTMLCanvasElement;
                  if (canvas) {
                    const link = document.createElement("a");
                    link.download = "booking-qr.png";
                    link.href = canvas.toDataURL();
                    link.click();
                  }
                }}
                className="mt-4 w-full bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition flex items-center justify-center gap-2"
              >
                <Download size={16} /> Tải mã QR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingPage;