// src/components/layout/AdminLayout.tsx
import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Scissors,
  Tag,
  MapPin,
  Users,
  UserCog,
  Calendar,
  DollarSign,
  LogOut,
  Menu,
  X
} from 'lucide-react';

const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);

  const menuItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/services', icon: Scissors, label: 'Dịch vụ' },
    { path: '/admin/categories', icon: Tag, label: 'Danh mục' },
    { path: '/admin/staff', icon: UserCog, label: 'Nhân viên' },
    { path: '/admin/customers', icon: Users, label: 'Khách hàng' },
    { path: '/admin/bookings', icon: Calendar, label: 'Lịch hẹn' },
    { path: '/admin/revenue', icon: DollarSign, label: 'Doanh thu' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 bg-gradient-to-b from-stone-800 to-stone-900 text-white transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-64'} transition-transform duration-300 ease-in-out z-30 w-64 shadow-xl`}>
        <div className="flex items-center justify-between p-4 border-b border-stone-700">
          <Link to="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">B</span>
            </div>
            <span className="text-lg font-semibold">Admin Panel</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-stone-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 border-b border-stone-700">
          <p className="text-sm text-stone-400">Xin chào,</p>
          <p className="font-semibold">{user?.info?.ho_ten || user?.email}</p>
          <p className="text-xs text-amber-500 mt-1">Quản trị viên</p>
        </div>

        <nav className="p-4">
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                      isActive 
                        ? 'bg-amber-600 text-white shadow-lg' 
                        : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                    }`}
                  >
                    <item.icon size={20} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-stone-700">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 px-4 py-3 w-full rounded-lg text-stone-300 hover:bg-stone-800 hover:text-white transition"
          >
            <LogOut size={20} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className={`${sidebarOpen ? 'lg:ml-64' : ''} transition-margin duration-300`}>
        {/* Header - ĐÃ XÓA NÚT "VỀ TRANG CHỦ" */}
        <header className="bg-white shadow-sm sticky top-0 z-20">
          <div className="flex items-center px-4 py-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <Menu size={24} />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;