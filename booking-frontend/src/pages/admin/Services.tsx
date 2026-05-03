// src/pages/admin/Services.tsx
import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import { serviceService } from '../../services/service.service';
import { toast } from 'react-hot-toast';
import { Plus, Edit, Trash2, Search, X, Eye, EyeOff } from 'lucide-react';
import ConfirmModal from '../../components/ConfirmModal';

const AdminServices: React.FC = () => {
  const [services, setServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    danh_muc_id: '',
    ten_dich_vu: '',
    gia: '',
    thoi_gian: '',
    mo_ta: '',
    trang_thai: 'ACTIVE'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [servicesRes, categoriesRes] = await Promise.all([
        adminService.getAllServices(),
        serviceService.getCategories()
      ]);
      setServices(servicesRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('Load data error:', error);
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingService(null);
    setFormData({
      danh_muc_id: '',
      ten_dich_vu: '',
      gia: '',
      thoi_gian: '',
      mo_ta: '',
      trang_thai: 'ACTIVE'
    });
  };

  const handleOpenModal = (service?: any) => {
    if (service) {
      setEditingService(service);
      setFormData({
        danh_muc_id: service.danh_muc_id?.toString() || '',
        ten_dich_vu: service.ten_dich_vu || '',
        gia: service.gia?.toString() || '',
        thoi_gian: service.thoi_gian?.toString() || '',
        mo_ta: service.mo_ta || '',
        trang_thai: service.trang_thai || 'ACTIVE'
      });
    } else {
      setEditingService(null);
      setFormData({
        danh_muc_id: '',
        ten_dich_vu: '',
        gia: '',
        thoi_gian: '',
        mo_ta: '',
        trang_thai: 'ACTIVE'
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const submitData = {
        danh_muc_id: parseInt(formData.danh_muc_id),
        ten_dich_vu: formData.ten_dich_vu,
        gia: parseInt(formData.gia),
        thoi_gian: parseInt(formData.thoi_gian),
        mo_ta: formData.mo_ta,
        trang_thai: formData.trang_thai
      };

      if (editingService) {
        await adminService.updateService(editingService.id, submitData);
        toast.success('Cập nhật dịch vụ thành công');
      } else {
        await adminService.createService(submitData);
        toast.success('Thêm dịch vụ thành công');
      }
      handleCloseModal();
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Thao tác thất bại');
    }
  };

  // Hàm xử lý xóa với modal xác nhận
  const handleDeleteClick = (id: number) => {
    setDeletingId(id);
    setShowConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (deletingId) {
      try {
        await adminService.deleteService(deletingId);
        toast.success('Xóa dịch vụ thành công');
        loadData();
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Xóa thất bại');
      } finally {
        setShowConfirm(false);
        setDeletingId(null);
      }
    }
  };

  const handleCancelDelete = () => {
    setShowConfirm(false);
    setDeletingId(null);
  };

  const toggleStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await adminService.updateService(id, { trang_thai: newStatus });
      toast.success(newStatus === 'ACTIVE' ? 'Đã kích hoạt dịch vụ' : 'Đã tạm dừng dịch vụ');
      loadData();
    } catch (error) {
      toast.error('Cập nhật thất bại');
    }
  };

  const filteredServices = services.filter((s: any) =>
    s.ten_dich_vu?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.mo_ta?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="flex justify-center items-center h-64">Đang tải...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Quản lý dịch vụ</h1>
          <p className="text-gray-500 text-sm mt-1">Thêm, sửa, xóa dịch vụ</p>
        </div>
        <button onClick={() => handleOpenModal()} className="bg-amber-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-amber-700 transition">
          <Plus size={20} /> Thêm dịch vụ
        </button>
      </div>

      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Tìm kiếm dịch vụ..."
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Tên dịch vụ</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Danh mục</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Giá</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Thời gian</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Trạng thái</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredServices.map((service: any) => (
              <tr key={service.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">{service.id}</td>
                <td className="px-6 py-4 font-medium text-gray-800">{service.ten_dich_vu}</td>
                <td className="px-6 py-4">{service.danhmuc?.ten_danh_muc}</td>
                <td className="px-6 py-4 text-amber-600 font-semibold">{service.gia?.toLocaleString()}đ</td>
                <td className="px-6 py-4">{service.thoi_gian} phút</td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleStatus(service.id, service.trang_thai)}
                    className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${
                      service.trang_thai === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {service.trang_thai === 'ACTIVE' ? <Eye size={12} /> : <EyeOff size={12} />}
                    {service.trang_thai === 'ACTIVE' ? 'Hoạt động' : 'Tạm dừng'}
                  </button>
                </td>
                <td className="px-6 py-4">
                  <button onClick={() => handleOpenModal(service)} className="text-blue-600 hover:text-blue-800 mr-3">
                    <Edit size={18} />
                  </button>
                  <button onClick={() => handleDeleteClick(service.id)} className="text-red-600 hover:text-red-800">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal xác nhận xóa */}
      <ConfirmModal
        isOpen={showConfirm}
        title="Xác nhận xóa dịch vụ"
        message="Bạn có chắc chắn muốn xóa dịch vụ này? Hành động này sẽ chỉ vô hiệu hóa dịch vụ nếu có lịch hẹn liên quan, và không thể khôi phục dễ dàng."
        confirmText="Xóa"
        cancelText="Hủy"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        isDanger={true}
      />

      {/* Modal thêm/sửa dịch vụ */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingService ? 'Sửa dịch vụ' : 'Thêm dịch vụ mới'}</h2>
              <button onClick={handleCloseModal}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Danh mục</label>
                <select
                  className="w-full p-2 border rounded-lg"
                  value={formData.danh_muc_id}
                  onChange={(e) => setFormData({ ...formData, danh_muc_id: e.target.value })}
                  required
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.ten_danh_muc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tên dịch vụ</label>
                <input
                  type="text"
                  className="w-full p-2 border rounded-lg"
                  value={formData.ten_dich_vu}
                  onChange={(e) => setFormData({ ...formData, ten_dich_vu: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label>Giá (VNĐ)</label>
                  <input
                    type="number"
                    className="w-full p-2 border rounded-lg"
                    value={formData.gia}
                    onChange={(e) => setFormData({ ...formData, gia: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label>Thời gian (phút)</label>
                  <input
                    type="number"
                    className="w-full p-2 border rounded-lg"
                    value={formData.thoi_gian}
                    onChange={(e) => setFormData({ ...formData, thoi_gian: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label>Mô tả</label>
                <textarea
                  className="w-full p-2 border rounded-lg"
                  rows={3}
                  value={formData.mo_ta}
                  onChange={(e) => setFormData({ ...formData, mo_ta: e.target.value })}
                />
              </div>
              <div>
                <label>Trạng thái</label>
                <select
                  className="w-full p-2 border rounded-lg"
                  value={formData.trang_thai}
                  onChange={(e) => setFormData({ ...formData, trang_thai: e.target.value })}
                >
                  <option value="ACTIVE">Hoạt động</option>
                  <option value="INACTIVE">Tạm dừng</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition">
                  {editingService ? 'Cập nhật' : 'Thêm mới'}
                </button>
                <button type="button" onClick={handleCloseModal} className="flex-1 bg-gray-200 py-2 rounded-lg hover:bg-gray-300 transition">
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

export default AdminServices;