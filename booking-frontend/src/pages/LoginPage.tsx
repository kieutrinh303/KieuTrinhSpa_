// D:/booking-system/booking-frontend/src/pages/LoginPage.tsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";
import { Mail, Lock, LogIn, Eye, EyeOff, Flower2, ArrowRight } from "lucide-react";
import GoogleLoginButton from "../components/GoogleLoginButton";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [forgotData, setForgotData] = useState({
    email: "",
    otp: "",
    new_password: "",
    confirm_password: "",
  });
  const [step, setStep] = useState(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLoading(true);
    setErrorMessage("");

    try {
      // Gọi API login trực tiếp để lấy thông tin user role
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = "Email hoặc mật khẩu không đúng";
        setErrorMessage(msg);
        toast.error(msg);
        setIsLoading(false);
        return;
      }

      if (data.token) {
        // Lưu vào localStorage
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        
        // Cập nhật context
        await login(formData.email, formData.password);
        
        toast.success("Đăng nhập thành công!");
        
        // CHUYỂN HƯỚNG THEO ROLE
        if (data.user?.role === "ADMIN") {
          navigate("/admin");
        } else if (data.user?.role === "NHAN_VIEN") {
          navigate("/staff");
        } else {
          navigate("/");
        }
      }
    } catch (error: any) {
      console.error("Login error:", error);
      setErrorMessage("Không thể kết nối đến server. Vui lòng thử lại.");
      toast.error("Không thể kết nối đến server");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotData.email }),
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Mã OTP đã được gửi! Vui lòng kiểm tra terminal backend.", { duration: 5000 });
        setStep(2);
      } else {
        setErrorMessage(data.message);
        toast.error(data.message, { duration: 4000 });
      }
    } catch (error) {
      setErrorMessage("Không thể kết nối đến server. Vui lòng thử lại.");
      toast.error("Không thể kết nối đến server", { duration: 4000 });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("http://localhost:5000/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotData.email, otp: forgotData.otp }),
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Xác thực thành công!", { duration: 3000 });
        setStep(3);
      } else {
        setErrorMessage(data.message);
        toast.error(data.message, { duration: 4000 });
      }
    } catch (error) {
      setErrorMessage("Xác thực thất bại. Vui lòng thử lại.");
      toast.error("Xác thực thất bại", { duration: 4000 });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (forgotData.new_password !== forgotData.confirm_password) {
      setErrorMessage("Mật khẩu xác nhận không khớp");
      toast.error("Mật khẩu xác nhận không khớp", { duration: 4000 });
      return;
    }

    if (forgotData.new_password.length < 6) {
      setErrorMessage("Mật khẩu phải có ít nhất 6 ký tự");
      toast.error("Mật khẩu phải có ít nhất 6 ký tự", { duration: 4000 });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotData.email,
          new_password: forgotData.new_password,
          confirm_password: forgotData.confirm_password,
        }),
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Đặt lại mật khẩu thành công!", { duration: 3000 });
        setShowForgotPassword(false);
        setStep(1);
        setForgotData({ email: "", otp: "", new_password: "", confirm_password: "" });
        setErrorMessage("");
      } else {
        setErrorMessage(data.message);
        toast.error(data.message, { duration: 4000 });
      }
    } catch (error) {
      setErrorMessage("Đặt lại mật khẩu thất bại. Vui lòng thử lại.");
      toast.error("Đặt lại mật khẩu thất bại", { duration: 4000 });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-100 via-white to-amber-50 flex items-center justify-center py-12 px-4 relative">
      {/* Decorative blobs */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-amber-100 rounded-full opacity-30 blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-80 h-80 bg-amber-200 rounded-full opacity-30 blur-3xl"></div>

      <div className="max-w-md w-full relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-700 rounded-2xl flex items-center justify-center shadow-lg">
              <Flower2 className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-stone-800">Chào mừng trở lại</h1>
          <p className="text-stone-500 mt-2">Đăng nhập để tiếp tục trải nghiệm</p>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-amber-100">
          {!showForgotPassword ? (
            <>
              <h2 className="text-2xl font-semibold text-stone-800 mb-6">Đăng nhập</h2>

              {errorMessage && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-red-600 text-sm text-center">⚠️ {errorMessage}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Email</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400 group-focus-within:text-amber-500 transition" size={18} />
                    <input
                      type="email"
                      required
                      className="w-full pl-11 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">Mật khẩu</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400 group-focus-within:text-amber-500 transition" size={18} />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      className="w-full pl-11 pr-12 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-stone-400 hover:text-amber-600 transition"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button type="button" onClick={() => setShowForgotPassword(true)} className="text-sm text-amber-600 hover:text-amber-700 transition">
                    Quên mật khẩu?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 group"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Đăng nhập</span>
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition" />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-stone-200"></div></div>
                <div className="relative flex justify-center text-sm"><span className="px-3 bg-white text-stone-400">Hoặc</span></div>
              </div>

              <div className="mt-4"><GoogleLoginButton /></div>

              <div className="mt-6 text-center">
                <p className="text-stone-600">
                  Chưa có tài khoản?{" "}
                  <Link to="/register" className="text-amber-600 hover:text-amber-700 font-semibold hover:underline transition">
                    Đăng ký ngay
                  </Link>
                </p>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-semibold text-stone-800 mb-6">
                {step === 1 && "Quên mật khẩu"}
                {step === 2 && "Xác nhận mã OTP"}
                {step === 3 && "Đặt lại mật khẩu"}
              </h2>

              {errorMessage && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm text-center font-medium">
                    ⚠️ {errorMessage}
                  </p>
                </div>
              )}

              <form
                onSubmit={
                  step === 1
                    ? handleForgotPassword
                    : step === 2
                    ? handleVerifyOtp
                    : handleResetPassword
                }
                className="space-y-6"
              >
                {step === 1 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email đăng ký
                    </label>
                    <div className="relative">
                      <Mail
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={20}
                      />
                      <input
                        type="email"
                        required
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="your@email.com"
                        value={forgotData.email}
                        onChange={(e) =>
                          setForgotData({
                            ...forgotData,
                            email: e.target.value,
                          })
                        }
                      />
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Mã OTP sẽ hiển thị trong terminal backend
                    </p>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mã OTP
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Nhập mã 6 số"
                      value={forgotData.otp}
                      onChange={(e) =>
                        setForgotData({ ...forgotData, otp: e.target.value })
                      }
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      Kiểm tra mã OTP trong terminal backend
                    </p>
                  </div>
                )}

                {step === 3 && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mật khẩu mới
                      </label>
                      <div className="relative">
                        <Lock
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                          size={20}
                        />
                        <input
                          type="password"
                          required
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder="••••••••"
                          value={forgotData.new_password}
                          onChange={(e) =>
                            setForgotData({
                              ...forgotData,
                              new_password: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Xác nhận mật khẩu mới
                      </label>
                      <div className="relative">
                        <Lock
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                          size={20}
                        />
                        <input
                          type="password"
                          required
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder="••••••••"
                          value={forgotData.confirm_password}
                          onChange={(e) =>
                            setForgotData({
                              ...forgotData,
                              confirm_password: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading
                    ? "Đang xử lý..."
                    : step === 1
                    ? "Gửi mã OTP"
                    : step === 2
                    ? "Xác nhận"
                    : "Đặt lại mật khẩu"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setStep(1);
                    setForgotData({
                      email: "",
                      otp: "",
                      new_password: "",
                      confirm_password: "",
                    });
                    setErrorMessage("");
                  }}
                  className="w-full text-gray-600 hover:text-gray-800"
                >
                  Quay lại đăng nhập
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;