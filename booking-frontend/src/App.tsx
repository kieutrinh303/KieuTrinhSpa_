import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "./context/AuthContext";
import MainLayout from "./components/layout/MainLayout";
import AdminLayout from "./components/layout/AdminLayout";
import StaffLayout from "./components/layout/StaffLayout";
import AuthLayout from "./components/layout/AuthLayout";
import PrivateRoute from "./components/PrivateRoute";
import GoogleCallback from "./pages/GoogleCallback";
import ChatBot from "./components/ChatBot";
import ContactPage from './pages/ContactPage';
import PaymentPage from './pages/PaymentPage';
import PaymentResultPage from './pages/PaymentResultPage';
import ScrollToTop from './components/ScrollToTop';
// Public pages
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ServicesPage from "./pages/ServicesPage";
import ServiceDetailPage from "./pages/ServiceDetailPage";
import { CartProvider } from './context/CartContext';
import CartPage from './pages/CartPage';
// Customer pages
import BookingPage from "./pages/BookingPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import BookingDetailPage from "./pages/BookingDetailPage";
import ProfilePage from "./pages/ProfilePage";
import LoyaltyPage from "./pages/LoyaltyPage";
import InvoiceDetailPage from "./pages/InvoiceDetailPage";
import PaymentHistoryPage from "./pages/PaymentHistoryPage";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminServices from "./pages/admin/Services";
import AdminCategories from "./pages/admin/Categories";
import AdminStaff from "./pages/admin/Staff";
import AdminCustomers from "./pages/admin/Customers";
import AdminBookings from "./pages/admin/Bookings";
import AdminRevenue from "./pages/admin/Revenue";

// Staff pages
import StaffDashboard from "./pages/staff/Dashboard";
import StaffSchedule from "./pages/staff/Schedule";
import StaffBookings from "./pages/staff/Bookings";
import StaffBookingDetail from './pages/staff/BookingDetail';

const queryClient = new QueryClient();

// Component điều hướng theo role
const RoleBasedRedirect = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/" />;

  switch (user.role) {
    case "ADMIN":
      return <Navigate to="/admin" />;
    case "NHAN_VIEN":
      return <Navigate to="/staff" />;
    default:
      return <Navigate to="/" />;
  }
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        {/* ✅ CartProvider phải wrap bên trong BrowserRouter và bên ngoài Routes */}
        <CartProvider>
          <AuthProvider>
            <Toaster position="top-right" />
            <ChatBot />
            <Routes>
              {/* ==================== PUBLIC ROUTES (CÓ HEADER + FOOTER) ==================== */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/services/:id" element={<ServiceDetailPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/auth/google/callback" element={<GoogleCallback />} />
                {/* ✅ Thêm route CartPage vào public routes (có thể truy cập khi chưa login) */}
                <Route path="/cart" element={<CartPage />} />
              </Route>

              {/* ==================== AUTH ROUTES (KHÔNG HEADER, KHÔNG FOOTER) ==================== */}
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              {/* ==================== CUSTOMER ROUTES (CÓ HEADER + FOOTER, CẦN LOGIN) ==================== */}
              <Route
                element={
                  <PrivateRoute>
                    <MainLayout />
                  </PrivateRoute>
                }
              >
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/my-bookings" element={<MyBookingsPage />} />
                <Route path="/my-bookings/:id" element={<BookingDetailPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/loyalty" element={<LoyaltyPage />} />
                <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
                <Route path="/payment-history" element={<PaymentHistoryPage />} />
                <Route path="/payment/:bookingId" element={<PaymentPage />} />
                <Route path="/payment/result" element={<PaymentResultPage />} />
              </Route>

              {/* ==================== ADMIN ROUTES ==================== */}
              <Route
                path="/admin"
                element={
                  <PrivateRoute roles={["ADMIN"]}>
                    <AdminLayout />
                  </PrivateRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="services" element={<AdminServices />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="staff" element={<AdminStaff />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="revenue" element={<AdminRevenue />} />
              </Route>

              {/* ==================== STAFF ROUTES ==================== */}
              <Route
                path="/staff"
                element={
                  <PrivateRoute roles={["NHAN_VIEN"]}>
                    <StaffLayout />
                  </PrivateRoute>
                }
              >
                <Route index element={<StaffDashboard />} />
                <Route path="schedule" element={<StaffSchedule />} />
                <Route path="bookings" element={<StaffBookings />} />
                <Route path="bookings/:id" element={<StaffBookingDetail />} />
              </Route>

              {/* ==================== PAYMENT ROUTES (CÔNG KHAI) ==================== */}
              <Route path="/momo/payment" element={<PaymentPage />} />
              <Route path="/payment/:bookingId" element={<PaymentPage />} />
              <Route path="/vnpay/payment" element={<PaymentPage />} />

              {/* Role-based redirect */}
              <Route path="/dashboard" element={<RoleBasedRedirect />} />
            </Routes>
            <ScrollToTop />
          </AuthProvider>
        </CartProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;