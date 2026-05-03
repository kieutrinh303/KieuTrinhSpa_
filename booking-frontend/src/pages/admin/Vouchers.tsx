// src/pages/admin/Vouchers.tsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { Plus, Edit, Trash2, Search, X, Tag, Calendar } from 'lucide-react';

const AdminVouchers: React.FC = () => {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    ma_voucher: '',
    ten_voucher: '',
    loai_giam: 'PERCENT',
    gia_tri: '',
    giam_toi_da: '',
    don_hang_toi_thieu: '0',
    so_luong: '',
    ngay_bat_dau: '',
    ngay_ket_thuc: '',
    trang_thai: 'ACTIVE'
  });

  useEffect(() => {
    loadVouchers();
  }, []);

  const loadVouchers = async () => {
    try {
      const res = await api.get('/admin/vouchers');
      setVouchers(res.data.data || []);
    } catch (error) {
      toast.error('Không thể tải danh sách voucher');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        gia_tri: parseInt(formData.gia_tri),
        giam_toi_da: formData.giam_toi_da ? parseInt(formData.giam_toi_da) : undefined,
        don_hang_toi_thieu: parseInt(formData.don_hang_toi_thieu),
        so_luong: parseInt(formData.so_luong)
      };

      if (editingVoucher) {
        await api.put(`/admin/vouchers/${editingVoucher.id}`, submitData);
        toast.success('Cập nhật voucher thành công');
      } else {
        await api.post('/admin/vouchers', submitData);
        toast.success('Thêm voucher thành công');
      }
      setShowModal(false);
      loadVouchers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Thao tác thất bại');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa voucher này?')) return;
    try {
      await api.delete(`/admin/vouchers/${id}`);
      toast.success('Xóa voucher thành công');
      loadVouchers();
    } catch (error) {
      toast.error('Xóa thất bại');
    }
  };

  const filteredVouchers = vouchers.filter((v: any) =>
    v.ma_voucher?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.ten_voucher?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="flex justify-center items-center h-64">Đang tải...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Quản lý Voucher</h1>
          <p className="text-gray-500 text-sm mt-1">Tạo mã giảm giá cho khách hàng</p>
        </div>
        <button onClick={() => { setEditingVoucher(null); setFormData({ ma_voucher: '', ten_voucher: '', loai_giam: 'PERCENT', gia_tri: '', giam_toi_da: '', don_hang_toi_thieu: '0', so_luong: '', ngay_bat_dau: '', ngay_ket_thuc: '', trang_thai: 'ACTIVE' }); setShowModal(true); }} className="bg-amber-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-amber-700 transition">
          <Plus size={20} /> Thêm voucher
        </button>
      </div>

      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input type="text" placeholder="Tìm kiếm voucher..." className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Mã</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Tên</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Giảm giá</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Số lượng</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Thời hạn</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Trạng thái</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredVouchers.map((voucher: any) => (
              <tr key={voucher.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-mono text-sm font-semibold text-amber-600">{voucher.ma_voucher}</td>
                <td className="px-6 py-4">{voucher.ten_voucher}</td>
                <td className="px-6 py-4">{voucher.loai_giam === 'PERCENT' ? `${voucher.gia_tri}%` : `${voucher.gia_tri?.toLocaleString()}đ`}</td>
                <td className="px-6 py-4">{voucher.so_luong - voucher.da_su_dung}/{voucher.so_luong}</td>
                <td className="px-6 py-4 text-sm">{new Date(voucher.ngay_ket_thuc).toLocaleDateString('vi-VN')}</td>
                <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs ${voucher.trang_thai === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{voucher.trang_thai === 'ACTIVE' ? 'Hoạt động' : 'Tạm dừng'}</span></td>
                <td className="px-6 py-4"><button onClick={() => { setEditingVoucher(voucher); setFormData(voucher); setShowModal(true); }} className="text-blue-600 hover:text-blue-800 mr-3"><Edit size={18} /></button><button onClick={() => handleDelete(voucher.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4"><h2 className="text-xl font-bold">{editingVoucher ? 'Sửa voucher' : 'Thêm voucher mới'}</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm font-medium mb-1">Mã voucher *</label><input type="text" className="w-full p-2 border rounded-lg" value={formData.ma_voucher} onChange={(e) => setFormData({...formData, ma_voucher: e.target.value.toUpperCase()})} required placeholder="VD: SUMMER20" /></div>
              <div><label className="block text-sm font-medium mb-1">Tên voucher</label><input type="text" className="w-full p-2 border rounded-lg" value={formData.ten_voucher} onChange={(e) => setFormData({...formData, ten_voucher: e.target.value})} placeholder="Giảm 20% mùa hè" /></div>
              <div className="grid grid-cols-2 gap-4"><div><label>Loại giảm</label><select className="w-full p-2 border rounded-lg" value={formData.loai_giam} onChange={(e) => setFormData({...formData, loai_giam: e.target.value})}><option value="PERCENT">Phần trăm (%)</option><option value="FIXED">Số tiền cố định</option></select></div><div><label>Giá trị giảm</label><input type="number" className="w-full p-2 border rounded-lg" value={formData.gia_tri} onChange={(e) => setFormData({...formData, gia_tri: e.target.value})} required /></div></div>
              <div className="grid grid-cols-2 gap-4"><div><label>Giảm tối đa</label><input type="number" className="w-full p-2 border rounded-lg" value={formData.giam_toi_da} onChange={(e) => setFormData({...formData, giam_toi_da: e.target.value})} placeholder="VD: 50000" /></div><div><label>Đơn tối thiểu</label><input type="number" className="w-full p-2 border rounded-lg" value={formData.don_hang_toi_thieu} onChange={(e) => setFormData({...formData, don_hang_toi_thieu: e.target.value})} /></div></div>
              <div className="grid grid-cols-2 gap-4"><div><label>Số lượng</label><input type="number" className="w-full p-2 border rounded-lg" value={formData.so_luong} onChange={(e) => setFormData({...formData, so_luong: e.target.value})} required /></div></div>
              <div className="grid grid-cols-2 gap-4"><div><label>Ngày bắt đầu</label><input type="date" className="w-full p-2 border rounded-lg" value={formData.ngay_bat_dau} onChange={(e) => setFormData({...formData, ngay_bat_dau: e.target.value})} required /></div><div><label>Ngày kết thúc</label><input type="date" className="w-full p-2 border rounded-lg" value={formData.ngay_ket_thuc} onChange={(e) => setFormData({...formData, ngay_ket_thuc: e.target.value})} required /></div></div>
              <div className="flex gap-3 pt-4"><button type="submit" className="flex-1 bg-amber-600 text-white py-2 rounded-lg">{editingVoucher ? 'Cập nhật' : 'Thêm mới'}</button><button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-200 py-2 rounded-lg">Hủy</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVouchers;