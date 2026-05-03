// src/pages/admin/Categories.tsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Plus, Edit, Trash2, X, Eye, EyeOff } from 'lucide-react';
import api from '../../services/api';

const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [formData, setFormData] = useState({ ten_danh_muc: '', trang_thai: 'ACTIVE' });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/categories'); // cần backend có route này
      setCategories(res.data?.data || []);
    } catch (error) {
      console.error('Load categories error:', error);
      toast.error('Không thể tải danh mục');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (category?: any) => {
    if (category) {
      setEditingCategory(category);
      setFormData({
        ten_danh_muc: category.ten_danh_muc || '',
        trang_thai: category.trang_thai || 'ACTIVE'
      });
    } else {
      setEditingCategory(null);
      setFormData({ ten_danh_muc: '', trang_thai: 'ACTIVE' });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCategory(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.ten_danh_muc.trim()) {
      toast.error('Tên danh mục không được để trống');
      return;
    }

    try {
      if (editingCategory) {
        await api.put(`/admin/categories/${editingCategory.id}`, {
          ten_danh_muc: formData.ten_danh_muc,
          trang_thai: formData.trang_thai
        });
        toast.success('Cập nhật danh mục thành công');
      } else {
        await api.post('/admin/categories', {
          ten_danh_muc: formData.ten_danh_muc
        });
        toast.success('Thêm danh mục thành công');
      }
      handleCloseModal();
      loadCategories();
    } catch (error: any) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.message || (editingCategory ? 'Cập nhật thất bại' : 'Thêm thất bại'));
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa danh mục này? Các dịch vụ thuộc danh mục sẽ bị ảnh hưởng.')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      toast.success('Xóa danh mục thành công');
      loadCategories();
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.message || 'Xóa thất bại');
    }
  };

  const toggleStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.put(`/admin/categories/${id}`, { trang_thai: newStatus });
      toast.success(newStatus === 'ACTIVE' ? 'Đã kích hoạt danh mục' : 'Đã tạm dừng danh mục');
      loadCategories();
    } catch (error) {
      toast.error('Cập nhật trạng thái thất bại');
    }
  };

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
          <h1 className="text-2xl font-bold text-stone-800">Quản lý danh mục</h1>
          <p className="text-gray-500 text-sm mt-1">Thêm, sửa, xóa danh mục dịch vụ</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-amber-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-amber-700 transition"
        >
          <Plus size={20} /> Thêm danh mục
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên danh mục</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Số dịch vụ</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm">{cat.id}</td>
                <td className="px-6 py-4 font-medium text-gray-800">{cat.ten_danh_muc}</td>
                <td className="px-6 py-4 text-sm">{cat._count?.dichvu || cat._count?.DICHVU || 0}</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleStatus(cat.id, cat.trang_thai)}
                    className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${
                      cat.trang_thai === 'ACTIVE'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {cat.trang_thai === 'ACTIVE' ? <Eye size={12} /> : <EyeOff size={12} />}
                    {cat.trang_thai === 'ACTIVE' ? 'Hoạt động' : 'Tạm dừng'}
                  </button>
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => handleOpenModal(cat)}
                    className="text-blue-600 hover:text-blue-800 mr-3"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-500">
                  Chưa có danh mục nào
                </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-stone-800">
                {editingCategory ? 'Sửa danh mục' : 'Thêm danh mục'}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên danh mục</label>
                <input
                  type="text"
                  className="w-full p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                  value={formData.ten_danh_muc}
                  onChange={(e) => setFormData({ ...formData, ten_danh_muc: e.target.value })}
                  required
                />
              </div>
              {editingCategory && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                  <select
                    className="w-full p-2 border border-gray-200 rounded-lg"
                    value={formData.trang_thai}
                    onChange={(e) => setFormData({ ...formData, trang_thai: e.target.value })}
                  >
                    <option value="ACTIVE">Hoạt động</option>
                    <option value="INACTIVE">Tạm dừng</option>
                  </select>
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition"
                >
                  {editingCategory ? 'Cập nhật' : 'Thêm mới'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;