// src/pages/ProfilePage.tsx
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth.service';
import { toast } from 'react-hot-toast';
import { User, Mail, Phone, MapPin, Calendar, Award, Save, Lock, Flower2, Edit2, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  
  // ============================================
  // SỬA: Dùng as any để lấy dữ liệu từ user
  // ============================================
  const userData = user as any;
  
  const [formData, setFormData] = useState({
    ho_ten: userData?.ho_ten || userData?.info?.ho_ten || '',
    sdt: userData?.sdt || userData?.info?.sdt || '',
    dia_chi: userData?.dia_chi || userData?.info?.dia_chi || '',
    gioi_tinh: userData?.gioi_tinh || userData?.info?.gioi_tinh || '',
    ngay_sinh: (() => {
      const ngaySinh = userData?.ngay_sinh || userData?.info?.ngay_sinh;
      return ngaySinh ? new Date(ngaySinh).toISOString().split('T')[0] : '';
    })()
  });

  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    confirm_password: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(formData);
      toast.success('Cập nhật thông tin thành công');
      setIsEditing(false);
    } catch (error) {
      toast.error('Cập nhật thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.new_password !== passwordData.confirm_password) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }

    if (passwordData.new_password.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    setLoading(true);
    try {
      await authService.changePassword(
        passwordData.old_password,
        passwordData.new_password
      );
      toast.success('Đổi mật khẩu thành công');
      setPasswordData({
        old_password: '',
        new_password: '',
        confirm_password: ''
      });
      setShowPasswordForm(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Đổi mật khẩu thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Lấy điểm thưởng
  const diemThuong = userData?.diem_thuong || userData?.info?.diem_thuong || 0;

  return (
    <div className="bg-stone-50 min-h-screen py-12">
      <div className="container-custom">
        <h1 className="text-3xl md:text-4xl font-light text-stone-800 mb-8 text-center">Thông tin tài khoản</h1>
        <div className="w-20 h-0.5 bg-amber-500 mx-auto mb-10"></div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 text-center sticky top-24">
              <div className="relative">
                <div className="w-28 h-28 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User size={48} className="text-amber-600" />
                </div>
                <div className="absolute bottom-2 right-1/3 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              <h2 className="text-xl font-semibold text-stone-800">{formData.ho_ten || user?.email}</h2>
              <p className="text-gray-500 text-sm mt-1">{user?.email}</p>
              
              {(user?.role === 'KHACH_HANG') && (
                <div className="mt-6 p-4 bg-amber-50 rounded-xl">
                  <div className="flex items-center justify-center gap-2 text-amber-700">
                    <Award size={22} />
                    <span className="font-semibold text-lg">{diemThuong}</span>
                    <span className="text-sm">điểm thưởng</span>
                  </div>
                  <p className="text-xs text-amber-600 mt-1">Tích lũy điểm để nhận ưu đãi</p>
                </div>
              )}

              <div className="mt-6 space-y-3">
                <button
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-amber-600 border border-amber-600 rounded-xl hover:bg-amber-50 transition"
                >
                  <Lock size={16} />
                  <span>Đổi mật khẩu</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 border border-red-200 rounded-xl hover:bg-red-50 transition"
                >
                  <LogOut size={16} />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Form */}
            <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Flower2 className="w-5 h-5 text-amber-600" />
                  </div>
                  <h2 className="text-xl font-semibold text-stone-800">Thông tin cá nhân</h2>
                </div>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 text-amber-600 hover:text-amber-700 transition"
                  >
                    <Edit2 size={16} />
                    <span className="text-sm">Chỉnh sửa</span>
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Họ và tên</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400 group-focus-within:text-amber-500 transition" size={18} />
                      <input
                        type="text"
                        className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition disabled:bg-gray-100 disabled:text-gray-500"
                        value={formData.ho_ten}
                        onChange={(e) => setFormData({...formData, ho_ten: e.target.value})}
                        disabled={!isEditing}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400" size={18} />
                      <input
                        type="email"
                        className="w-full pl-12 pr-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-500"
                        value={user?.email || ''}
                        disabled
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Số điện thoại</label>
                    <div className="relative group">
                      <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400 group-focus-within:text-amber-500 transition" size={18} />
                      <input
                        type="tel"
                        className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition disabled:bg-gray-100"
                        value={formData.sdt}
                        onChange={(e) => setFormData({...formData, sdt: e.target.value})}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Địa chỉ</label>
                    <div className="relative group">
                      <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400 group-focus-within:text-amber-500 transition" size={18} />
                      <input
                        type="text"
                        className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition disabled:bg-gray-100"
                        value={formData.dia_chi}
                        onChange={(e) => setFormData({...formData, dia_chi: e.target.value})}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Giới tính</label>
                    <select
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition disabled:bg-gray-100"
                      value={formData.gioi_tinh}
                      onChange={(e) => setFormData({...formData, gioi_tinh: e.target.value})}
                      disabled={!isEditing}
                    >
                      <option value="">Chọn giới tính</option>
                      <option value="NAM">Nam</option>
                      <option value="NU">Nữ</option>
                      <option value="KHAC">Khác</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Ngày sinh</label>
                    <div className="relative group">
                      <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400 group-focus-within:text-amber-500 transition" size={18} />
                      <input
                        type="date"
                        className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition disabled:bg-gray-100"
                        value={formData.ngay_sinh}
                        onChange={(e) => setFormData({...formData, ngay_sinh: e.target.value})}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>

                {isEditing && (
                  <div className="flex gap-3 pt-6 border-t border-gray-100">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <Save size={18} />
                      {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-200 transition"
                    >
                      Hủy
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* Change Password Form */}
            {showPasswordForm && (
              <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Lock className="w-5 h-5 text-amber-600" />
                  </div>
                  <h2 className="text-xl font-semibold text-stone-800">Đổi mật khẩu</h2>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Mật khẩu cũ</label>
                    <input
                      type="password"
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                      value={passwordData.old_password}
                      onChange={(e) => setPasswordData({...passwordData, old_password: e.target.value})}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Mật khẩu mới</label>
                    <input
                      type="password"
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                      value={passwordData.new_password}
                      onChange={(e) => setPasswordData({...passwordData, new_password: e.target.value})}
                      required
                      minLength={6}
                    />
                    <p className="text-xs text-gray-400 mt-1">Mật khẩu phải có ít nhất 6 ký tự</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">Xác nhận mật khẩu mới</label>
                    <input
                      type="password"
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition"
                      value={passwordData.confirm_password}
                      onChange={(e) => setPasswordData({...passwordData, confirm_password: e.target.value})}
                      required
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300 disabled:opacity-50"
                    >
                      {loading ? 'Đang xử lý...' : 'Xác nhận đổi mật khẩu'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(false)}
                      className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-200 transition"
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;