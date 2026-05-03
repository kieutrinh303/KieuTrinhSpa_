// src/components/layout/Navbar.tsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Menu,
  X,
  User,
  LogOut,
  Calendar,
  Scissors,
  Home,
  Star,
  ChevronDown,
  Phone,
  MapPin,
  Clock,
  Heart,
  Sparkles,
  Flower2,
  LayoutDashboard,
  Award,
  CreditCard,
  ShoppingBag,
  QrCode,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import BookingQRModal from "../BookingQRModal";

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);

  // Ẩn navbar trên trang login/register
  if (location.pathname === "/login" || location.pathname === "/register") {
    return null;
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navItems = [
    { label: "Trang chủ", href: "/", icon: Home },
    { label: "Dịch vụ", href: "/services", icon: Scissors },
    { label: "Liên hệ", href: "/contact", icon: Phone },
  ];

  const quickLinks = [
    { label: "Về chúng tôi", href: "/about" },
    { label: "Chính sách", href: "/policy" },
    { label: "Tuyển dụng", href: "/careers" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      {/* Top Bar - Chỉ hiện khi chưa scroll */}
      <div
        className={`hidden lg:block transition-all duration-500 ${
          isScrolled
            ? "h-0 opacity-0 overflow-hidden"
            : "h-10 opacity-100 bg-stone-800 text-white text-sm"
        }`}
      >
        <div className="container-custom h-full flex justify-between items-center">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Phone size={14} />
              <span>Hotline: 1900 1234</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={14} />
              <span>25 Trần Thái Tông, Hà Nội</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={14} />
              <span>8:00 - 20:00 (Tất cả các ngày)</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {quickLinks.map((link, idx) => (
              <Link
                key={idx}
                to={link.href}
                className="hover:text-amber-400 transition text-xs"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav
        className={`transition-all duration-500 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-lg py-3"
            : "bg-white/90 backdrop-blur-sm py-5"
        }`}
      >
        <div className="container-custom">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                  <Flower2 className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full animate-pulse"></div>
              </div>
              <div>
                <span className="text-2xl font-bold text-amber-700">
                  Kiều Trinh
                </span>
                <span className="text-2xl font-light text-stone-700">
                  Spa
                </span>
                <p className="text-[10px] text-gray-400 -mt-1 tracking-wider">
                  TINH HOA LÀM ĐẸP
                </p>
              </div>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center space-x-8">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className="text-gray-700 hover:text-amber-600 transition font-medium relative group"
                >
                  {item.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-amber-500 group-hover:w-full transition-all duration-300"></span>
                </Link>
              ))}
            </div>

            {/* Right side - Actions */}
            <div className="hidden lg:flex items-center space-x-4">
              {/* QR Code Button */}
              <button
                onClick={() => setShowQRModal(true)}
                className="relative text-gray-700 hover:text-amber-600 transition p-2"
                title="Mã QR đặt lịch"
              >
                <QrCode size={22} />
              </button>

              {/* Giỏ hàng */}
              <Link
                to="/cart"
                className="relative text-gray-700 hover:text-amber-600 transition"
              >
                <ShoppingBag size={22} />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>

              {/* Booking Button */}
              <Link
                to="/booking"
                className="relative overflow-hidden group bg-gradient-to-r from-amber-600 to-amber-700 text-white px-6 py-2.5 rounded-full font-medium shadow-md hover:shadow-xl transition-all duration-300"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Sparkles size={18} />
                  Đặt lịch
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-amber-700 to-amber-800 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              </Link>

              {/* User Menu */}
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-3 text-gray-700 hover:text-amber-600 transition"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center shadow-md">
                      <User size={18} className="text-amber-600" />
                    </div>
                    <span className="font-medium">
                      {user.info?.ho_ten?.split(" ").pop() ||
                        user.email?.split("@")[0]}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`transition-transform duration-300 ${
                        isUserMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl py-2 z-50 border border-gray-100 animate-fadeInUp">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-semibold text-gray-800">
                          {user.info?.ho_ten || user.email}
                        </p>
                        <p className="text-xs text-gray-400">
                          {user.role === "ADMIN"
                            ? "Quản trị viên"
                            : user.role === "NHAN_VIEN"
                            ? "Nhân viên"
                            : "Khách hàng"}
                        </p>
                      </div>

                      {/* Dashboard link cho Admin và Staff */}
                      {user.role === "ADMIN" && (
                        <Link
                          to="/admin"
                          className="block px-4 py-2.5 text-gray-700 hover:bg-amber-50 transition"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <LayoutDashboard size={16} className="inline mr-3" />{" "}
                          Dashboard Admin
                        </Link>
                      )}
                      {user.role === "NHAN_VIEN" && (
                        <Link
                          to="/staff"
                          className="block px-4 py-2.5 text-gray-700 hover:bg-amber-50 transition"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <LayoutDashboard size={16} className="inline mr-3" />{" "}
                          Dashboard Staff
                        </Link>
                      )}

                      {/* Customer links */}
                      <Link
                        to="/profile"
                        className="block px-4 py-2.5 text-gray-700 hover:bg-amber-50 transition"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <User size={16} className="inline mr-3" /> Hồ sơ cá nhân
                      </Link>
                      <Link
                        to="/my-bookings"
                        className="block px-4 py-2.5 text-gray-700 hover:bg-amber-50 transition"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Calendar size={16} className="inline mr-3" /> Lịch hẹn
                        của tôi
                      </Link>
                      <Link
                        to="/loyalty"
                        className="block px-4 py-2.5 text-gray-700 hover:bg-amber-50 transition"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <Award size={16} className="inline mr-3" /> Điểm thưởng
                        & Hạng
                      </Link>
                      <Link
                        to="/payment-history"
                        className="block px-4 py-2.5 text-gray-700 hover:bg-amber-50 transition"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        <CreditCard size={16} className="inline mr-3" /> Lịch sử
                        thanh toán
                      </Link>

                      <div className="border-t border-gray-100 my-1"></div>
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2.5 text-red-600 hover:bg-red-50 transition"
                      >
                        <LogOut size={16} className="inline mr-3" /> Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    to="/login"
                    className="px-5 py-2 text-amber-600 border border-amber-600 rounded-full hover:bg-amber-50 transition font-medium"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    className="px-5 py-2 bg-amber-600 text-white rounded-full hover:bg-amber-700 transition shadow-md font-medium"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-gray-700"
            >
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`lg:hidden fixed inset-x-0 top-[73px] bg-white shadow-xl transition-all duration-300 z-40 ${
            isMenuOpen
              ? "max-h-screen opacity-100"
              : "max-h-0 opacity-0 overflow-hidden"
          }`}
        >
          <div className="p-5 space-y-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="flex items-center gap-3 text-gray-700 hover:text-amber-600 py-2 border-b border-gray-100"
                onClick={() => setIsMenuOpen(false)}
              >
                <item.icon size={18} /> {item.label}
              </Link>
            ))}

            {/* QR Code cho mobile */}
            <button
              onClick={() => {
                setShowQRModal(true);
                setIsMenuOpen(false);
              }}
              className="flex items-center gap-3 text-gray-700 hover:text-amber-600 py-2 border-b border-gray-100 w-full"
            >
              <QrCode size={18} /> Mã QR đặt lịch
            </button>

            {/* Giỏ hàng cho mobile */}
            <Link
              to="/cart"
              className="flex items-center gap-3 text-gray-700 hover:text-amber-600 py-2 border-b border-gray-100"
              onClick={() => setIsMenuOpen(false)}
            >
              <ShoppingBag size={18} /> Giỏ hàng
              {totalItems > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            <div className="pt-4 border-t border-gray-100">
              {user ? (
                <>
                  {user.role === "ADMIN" && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-3 text-gray-700 py-2"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <LayoutDashboard size={18} /> Dashboard Admin
                    </Link>
                  )}
                  {user.role === "NHAN_VIEN" && (
                    <Link
                      to="/staff"
                      className="flex items-center gap-3 text-gray-700 py-2"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <LayoutDashboard size={18} /> Dashboard Staff
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    className="flex items-center gap-3 text-gray-700 py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <User size={18} /> Hồ sơ
                  </Link>
                  <Link
                    to="/my-bookings"
                    className="flex items-center gap-3 text-gray-700 py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Calendar size={18} /> Lịch hẹn
                  </Link>
                  <Link
                    to="/loyalty"
                    className="flex items-center gap-3 text-gray-700 py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Award size={18} /> Điểm thưởng
                  </Link>
                  <Link
                    to="/payment-history"
                    className="flex items-center gap-3 text-gray-700 py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <CreditCard size={18} /> Lịch sử thanh toán
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 text-red-600 py-2 w-full"
                  >
                    <LogOut size={18} /> Đăng xuất
                  </button>
                </>
              ) : (
                <div className="space-y-3">
                  <Link
                    to="/login"
                    className="block text-center py-2 border border-amber-600 rounded-full text-amber-600"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    className="block text-center py-2 bg-amber-600 text-white rounded-full"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
            <div className="pt-4 border-t border-gray-100">
              <Link
                to="/booking"
                className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 rounded-full font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                <Sparkles size={18} /> Đặt lịch ngay
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* QR Modal */}
      <BookingQRModal
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
      />
    </header>
  );
};

export default Navbar;