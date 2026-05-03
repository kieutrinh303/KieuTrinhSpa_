// src/pages/admin/Staff.tsx
import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/admin.service';
import { branchService } from '../../services/branch.service';
import { toast } from 'react-hot-toast';
import { Plus, Edit, Trash2, X, User, Phone, Mail } from 'lucide-react';

const AdminStaff: React.FC = () => {
  const [staff, setStaff] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    ho_ten: '',
    sdt: '',
    chi_nhanh_id: '',
    chuc_vu: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [staffRes, branchesRes] = await Promise.all([
        adminService.getAllStaff(),
        branchService.getAll()
      ]);
      setStaff(staffRes.data || []);
      setBranches(branchesRes.data || []);
    } catch (error) {
      console.error('Load data error:', error);
      toast.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (staffMember?: any) => {
    if (staffMember) {
      setEditingStaff(staffMember);
      setFormData({
        email: staffMember.taikhoan?.email || '',
        password: '',
        ho_ten: staffMember.ho_ten || '',
        sdt: staffMember.sdt || '',
        chi_nhanh_id: staffMember.chi_nhanh_id?.toString() || '',
        chuc_vu: staffMember.chuc_vu || ''
      });
    } else {
      setEditingStaff(null);
      setFormData({
        email: '',
        password: '',
        ho_ten: '',
        sdt: '',
        chi_nhanh_id: '',
        chuc_vu: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingStaff(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingStaff) {
        const updateData = {
          ho_ten: formData.ho_ten,
          sdt: formData.sdt,
          chi_nhanh_id: parseInt(formData.chi_nhanh_id),
          chuc_vu: formData.chuc_vu
        };
        await adminService.updateStaff(editingStaff.id, updateData);
        toast.success('Cập nhật nhân viên thành công');
      } else {
        await adminService.createStaff(formData);
        toast.success('Thêm nhân viên thành công');
      }
      handleCloseModal();
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || (editingStaff ? 'Cập nhật thất bại' : 'Thêm thất bại'));
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa nhân viên này?')) return;
    try {
      await adminService.deleteStaff(id);
      toast.success('Xóa nhân viên thành công');
      loadData();
    } catch (error) {
      toast.error('Xóa thất bại');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Đang tải...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Quản lý nhân viên</h1>
          <p className="text-gray-500 text-sm mt-1">Quản lý nhân viên</p>
        </div>
        <button onClick={() => handleOpenModal()} className="bg-amber-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-amber-700 transition">
          <Plus size={20} /> Thêm nhân viên
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staff.map((member: any) => (
          <div key={member.id} className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                  <User className="text-amber-600" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-stone-800">{member.ho_ten}</h3>
                  <p className="text-sm text-gray-500">{member.chuc_vu || 'Nhân viên'}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleOpenModal(member)} className="text-blue-600 hover:text-blue-800"><Edit size={18} /></button>
                <button onClick={() => handleDelete(member.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-600"><Mail size={16} /><span>{member.taikhoan?.email}</span></div>
              {member.sdt && <div className="flex items-center gap-2 text-gray-600"><Phone size={16} /><span>{member.sdt}</span></div>}
              <div><span className="text-gray-500">Chi nhánh:</span> <span className="ml-2 font-medium">{member.chinhanh?.ten_chi_nhanh}</span></div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{editingStaff ? 'Sửa nhân viên' : 'Thêm nhân viên mới'}</h2>
              <button onClick={handleCloseModal}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Email</label><input type="email" className="w-full p-2 border rounded-lg" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required disabled={!!editingStaff} /></div>
              {!editingStaff && <div><label className="block text-sm font-medium mb-1">Mật khẩu</label><input type="password" className="w-full p-2 border rounded-lg" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required minLength={6} /></div>}
              <div><label className="block text-sm font-medium mb-1">Họ tên</label><input type="text" className="w-full p-2 border rounded-lg" value={formData.ho_ten} onChange={(e) => setFormData({...formData, ho_ten: e.target.value})} required /></div>
              <div><label className="block text-sm font-medium mb-1">Số điện thoại</label><input type="text" className="w-full p-2 border rounded-lg" value={formData.sdt} onChange={(e) => setFormData({...formData, sdt: e.target.value})} /></div>
              <div><label className="block text-sm font-medium mb-1">Chi nhánh</label><select className="w-full p-2 border rounded-lg" value={formData.chi_nhanh_id} onChange={(e) => setFormData({...formData, chi_nhanh_id: e.target.value})} required><option value="">Chọn chi nhánh</option>{branches.map((b: any) => (<option key={b.id} value={b.id}>{b.ten_chi_nhanh}</option>))}</select></div>
              <div><label className="block text-sm font-medium mb-1">Chức vụ</label><input type="text" className="w-full p-2 border rounded-lg" value={formData.chuc_vu} onChange={(e) => setFormData({...formData, chuc_vu: e.target.value})} placeholder="Nhân viên" /></div>
              <div className="flex gap-3 pt-4"><button type="submit" className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition">{editingStaff ? 'Cập nhật' : 'Thêm mới'}</button><button type="button" onClick={handleCloseModal} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition">Hủy</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStaff;