// src/pages/admin/Customers.tsx
import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { 
  Search, User, Phone, Mail, Award, Calendar, Loader2, 
  Lock, Unlock, RefreshCw, Edit, Trash2, X, Plus 
} from 'lucide-react';

const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  const [editForm, setEditForm] = useState({ ho_ten: '', sdt: '', email: '' });
  const [addForm, setAddForm] = useState({ email: '', password: '', ho_ten: '', sdt: '' });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllCustomers();
      setCustomers(res.data || []);
    } catch (error) {
      console.error('Load customers error:', error);
      toast.error('Không thể tải danh sách khách hàng');
    } finally {
      setLoading(false);
    }
  };

  // Thêm khách hàng mới
  const handleAddCustomer = async () => {
    if (!addForm.email || !addForm.password || !addForm.ho_ten) {
      toast.error('Vui lòng nhập email, mật khẩu và họ tên');
      return;
    }
    setActionLoading(-1);
    try {
      await api.post('/admin/customers', addForm);
      toast.success('Thêm khách hàng thành công');
      setShowAddModal(false);
      setAddForm({ email: '', password: '', ho_ten: '', sdt: '' });
      loadCustomers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Thêm thất bại');
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleStatus = async (customerId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'khóa' : 'mở khóa';
    if (!window.confirm(`Bạn có chắc muốn ${newStatus} tài khoản này?`)) return;
    setActionLoading(customerId);
    try {
      await api.put(`/admin/customers/${customerId}/toggle-status`);
      toast.success(`Đã ${newStatus} tài khoản thành công`);
      loadCustomers();
    } catch (error) {
      toast.error('Thao tác thất bại');
    } finally {
      setActionLoading(null);
    }
  };

  const handleResetPoints = async (customerId: number, customerName: string) => {
    if (!window.confirm(`Reset điểm thưởng của khách hàng "${customerName}"? Hành động này không thể hoàn tác.`)) return;
    setActionLoading(customerId);
    try {
      await api.put(`/admin/customers/${customerId}/reset-points`);
      toast.success('Đã reset điểm thưởng về 0');
      loadCustomers();
    } catch (error) {
      toast.error('Reset thất bại');
    } finally {
      setActionLoading(null);
    }
  };

  const handleEdit = (customer: any) => {
    setEditingCustomer(customer);
    setEditForm({
      ho_ten: customer.ho_ten || '',
      sdt: customer.sdt || '',
      email: customer.taikhoan?.email || ''
    });
    setShowEditModal(true);
  };

  const handleUpdateCustomer = async () => {
    if (!editingCustomer) return;
    setActionLoading(editingCustomer.id);
    try {
      await api.put(`/admin/customers/${editingCustomer.id}`, editForm);
      toast.success('Cập nhật thông tin khách hàng thành công');
      setShowEditModal(false);
      loadCustomers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Cập nhật thất bại');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (customerId: number, customerName: string) => {
    if (!window.confirm(`Bạn có chắc muốn xóa khách hàng "${customerName}"? Hành động này không thể hoàn tác.`)) return;
    setActionLoading(customerId);
    try {
      await api.delete(`/admin/customers/${customerId}`);
      toast.success('Đã vô hiệu hóa khách hàng');
      loadCustomers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Xóa thất bại');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredCustomers = customers.filter((c: any) =>
    c.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.sdt?.includes(searchTerm) ||
    c.taikhoan?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 size={32} className="animate-spin text-amber-600" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Quản lý khách hàng</h1>
          <p className="text-gray-500 text-sm mt-1">Danh sách khách hàng đã đăng ký</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition"
        >
          <Plus size={20} /> Thêm khách hàng
        </button>
      </div>

      {/* Search */}
      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Tìm kiếm theo tên, email hoặc số điện thoại..."
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Khách hàng</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Liên hệ</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Điểm thưởng</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày tạo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCustomers.map((customer: any) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm">{customer.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                        <User size={16} className="text-amber-600" />
                      </div>
                      <span className="font-medium text-stone-800">{customer.ho_ten || 'Chưa có tên'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {customer.taikhoan?.email && (
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Mail size={14} className="text-gray-400" />
                          <span>{customer.taikhoan.email}</span>
                        </div>
                      )}
                      {customer.sdt && (
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Phone size={14} className="text-gray-400" />
                          <span>{customer.sdt}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <Award size={16} className="text-yellow-500" />
                      <span className="font-semibold text-amber-600">{customer.diem_thuong || 0}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {customer.created_at ? new Date(customer.created_at).toLocaleDateString('vi-VN') : 'Chưa có'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      customer.taikhoan?.status === 'ACTIVE' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {customer.taikhoan?.status === 'ACTIVE' ? 'Hoạt động' : 'Không hoạt động'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(customer)}
                        className="p-1 rounded hover:bg-gray-100 transition"
                        title="Sửa thông tin"
                      >
                        <Edit size={16} className="text-blue-500" />
                      </button>
                      <button
                        onClick={() => handleDelete(customer.id, customer.ho_ten)}
                        disabled={actionLoading === customer.id}
                        className="p-1 rounded hover:bg-gray-100 transition"
                        title="Xóa khách hàng"
                      >
                        <Trash2 size={16} className="text-red-500" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(customer.id, customer.taikhoan?.status)}
                        disabled={actionLoading === customer.id}
                        className="p-1 rounded hover:bg-gray-100 transition"
                        title={customer.taikhoan?.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa'}
                      >
                        {customer.taikhoan?.status === 'ACTIVE' ? (
                          <Lock size={16} className="text-red-500" />
                        ) : (
                          <Unlock size={16} className="text-green-500" />
                        )}
                      </button>
                      <button
                        onClick={() => handleResetPoints(customer.id, customer.ho_ten)}
                        disabled={actionLoading === customer.id}
                        className="p-1 rounded hover:bg-gray-100 transition"
                        title="Reset điểm thưởng"
                      >
                        <RefreshCw size={16} className="text-blue-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredCustomers.length === 0 && !loading && (
        <div className="text-center py-12 bg-white rounded-2xl mt-6">
          <User size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">Không tìm thấy khách hàng nào</p>
        </div>
      )}

      {/* Modal Thêm khách hàng */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Thêm khách hàng mới</h2>
              <button onClick={() => setShowAddModal(false)}><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Email *</label>
                <input
                  type="email"
                  className="w-full p-2 border rounded-lg"
                  value={addForm.email}
                  onChange={(e) => setAddForm({...addForm, email: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mật khẩu *</label>
                <input
                  type="password"
                  className="w-full p-2 border rounded-lg"
                  value={addForm.password}
                  onChange={(e) => setAddForm({...addForm, password: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Họ tên *</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-lg"
                  value={addForm.ho_ten}
                  onChange={(e) => setAddForm({...addForm, ho_ten: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Số điện thoại</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-lg"
                  value={addForm.sdt}
                  onChange={(e) => setAddForm({...addForm, sdt: e.target.value})}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleAddCustomer}
                  className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition"
                >
                  Thêm
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-gray-200 py-2 rounded-lg hover:bg-gray-300 transition"
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Customer */}
      {showEditModal && editingCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Sửa thông tin khách hàng</h2>
              <button onClick={() => setShowEditModal(false)}><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Họ tên</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-lg"
                  value={editForm.ho_ten}
                  onChange={(e) => setEditForm({...editForm, ho_ten: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Số điện thoại</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-lg"
                  value={editForm.sdt}
                  onChange={(e) => setEditForm({...editForm, sdt: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  className="w-full p-2 border rounded-lg bg-gray-100"
                  value={editForm.email}
                  disabled
                />
                <p className="text-xs text-gray-400 mt-1">Email không thể sửa</p>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleUpdateCustomer}
                  className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition"
                >
                  Lưu thay đổi
                </button>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 bg-gray-200 py-2 rounded-lg hover:bg-gray-300 transition"
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;