import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { serviceService } from '../services/service.service';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Star, Clock, MapPin, ArrowLeft, Sparkles, Flower2, Calendar, User, CheckCircle, Shield, Award, MessageCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

// ✅ Mapping ảnh theo danh mục (giống với ServicesPage)
// Hàm lấy ảnh từ database (ưu tiên ảnh riêng, fallback theo danh mục)
const getServiceImage = (service: any) => {
  // Ưu tiên dùng ảnh riêng của dịch vụ (nếu có)
  if (service.hinh_anh) {
    return service.hinh_anh;
  }
  
  // Fallback: ảnh theo danh mục
  const categoryImages: Record<string, string> = {
    DA_MAT: "https://images.pexels.com/photos/3822145/pexels-photo-3822145.jpeg?auto=compress&cs=tinysrgb&w=800&h=400&fit=crop",
    MASSAGE: "https://images.pexels.com/photos/4198155/pexels-photo-4198155.jpeg?auto=compress&cs=tinysrgb&w=800&h=400&fit=crop",
    NAIL: "https://images.pexels.com/photos/3992872/pexels-photo-3992872.jpeg?auto=compress&cs=tinysrgb&w=800&h=400&fit=crop",
    TRIET_LONG: "https://images.pexels.com/photos/3992874/pexels-photo-3992874.jpeg?auto=compress&cs=tinysrgb&w=800&h=400&fit=crop",
    BODY: "https://images.pexels.com/photos/3992873/pexels-photo-3992873.jpeg?auto=compress&cs=tinysrgb&w=800&h=400&fit=crop",
  };
  
  const categoryName = service.danhmuc?.ten_danh_muc || "DA_MAT";
  return categoryImages[categoryName] || categoryImages.DA_MAT;
};

const ServiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, isInCart } = useCart();
  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadService();
    }
  }, [id]);

  const loadService = async () => {
    try {
      const res = await serviceService.getById(parseInt(id!));
      setService(res.data);
    } catch (error) {
      console.error('Load service error:', error);
      toast.error('Không thể tải thông tin dịch vụ');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!service) return;
    addToCart({
      dich_vu_id: service.id,
      ten_dich_vu: service.ten_dich_vu,
      gia: service.gia,
      thoi_gian: service.thoi_gian,
      mo_ta: service.mo_ta
    });
    toast.success(`🛒 Đã thêm "${service.ten_dich_vu}" vào giỏ hàng`);
  };

  const handleBooking = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/booking', { 
      state: { 
        selectedService: service,
        preselectedService: service 
      } 
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="text-center py-20 bg-stone-50 min-h-screen">
        <div className="container-custom">
          <h2 className="text-2xl font-bold text-gray-800">Không tìm thấy dịch vụ</h2>
          <button
            onClick={() => navigate('/services')}
            className="mt-6 text-amber-600 hover:text-amber-700 font-medium inline-flex items-center gap-2"
          >
            <ArrowLeft size={18} /> Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  const categoryName = service.danhmuc?.ten_danh_muc || "DA_MAT";
  const serviceImage = getServiceImage(service);
  const hasReviews = service.reviews?.list?.length > 0;

  return (
    <div className="bg-gradient-to-br from-stone-50 via-white to-amber-50/30 min-h-screen py-12">
      <div className="container-custom">
        {/* Back button */}
        <button
          onClick={() => navigate('/services')}
          className="group flex items-center gap-2 text-gray-500 hover:text-amber-600 mb-8 transition-all duration-300"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Quay lại danh sách dịch vụ</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column - Service info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Main Info Card */}
            <div className="bg-white rounded-3xl shadow-sm overflow-hidden">
              {/* Header với ảnh theo danh mục */}
              <div className="relative h-72 overflow-hidden">
                <img 
                  src={getServiceImage(service)}
                  alt={service.ten_dich_vu}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm mb-4">
                    <Sparkles size={14} />
                    <span>Liệu trình chuyên sâu</span>
                  </div>
                  <h1 className="text-3xl md:text-4xl font-bold mb-3">{service.ten_dich_vu}</h1>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Star size={16} fill="currentColor" className="text-yellow-400" />
                      <span className="font-semibold">{service.reviews?.summary?.average?.toFixed(1) || '5.0'}</span>
                      <span className="text-white/70 text-sm">({service.reviews?.summary?.total || 0} đánh giá)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={16} />
                      <span>{service.thoi_gian} phút</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="p-8">
                {/* Description */}
                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-stone-800 mb-4 flex items-center gap-2">
                    <div className="w-1 h-6 bg-amber-500 rounded-full"></div>
                    Mô tả dịch vụ
                  </h2>
                  <p className="text-gray-600 leading-relaxed">{service.mo_ta}</p>
                </div>

                {/* Benefits */}
                <div className="mb-8 p-6 bg-amber-50 rounded-2xl">
                  <h3 className="font-semibold text-stone-800 mb-4 flex items-center gap-2">
                    <Award size={18} className="text-amber-600" />
                    Lợi ích khi sử dụng dịch vụ
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle size={16} className="text-amber-500" />
                      <span>Đội ngũ chuyên viên giàu kinh nghiệm</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle size={16} className="text-amber-500" />
                      <span>Trang thiết bị hiện đại, vệ sinh an toàn</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle size={16} className="text-amber-500" />
                      <span>Sản phẩm chính hãng, nhập khẩu</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle size={16} className="text-amber-500" />
                      <span>Chăm sóc khách hàng tận tâm</span>
                    </div>
                  </div>
                </div>

                {/* Branches */}
                <div className="mb-8">
                  <h2 className="text-xl font-semibold text-stone-800 mb-4 flex items-center gap-2">
                    <div className="w-1 h-6 bg-amber-500 rounded-full"></div>
                    Chi nhánh áp dụng
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {service.branches?.map((branch: any) => (
                      <div
                        key={branch.id}
                        className="group border border-gray-100 rounded-xl p-4 hover:shadow-md transition-all duration-300 hover:border-amber-200"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center group-hover:bg-amber-200 transition">
                            <MapPin size={18} className="text-amber-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-800">{branch.ten_chi_nhanh}</h3>
                            <p className="text-sm text-gray-500 mt-1">{branch.dia_chi}</p>
                            {branch.sdt && (
                              <p className="text-xs text-amber-600 mt-2">📞 {branch.sdt}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reviews section */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-stone-800 flex items-center gap-2">
                      <div className="w-1 h-6 bg-amber-500 rounded-full"></div>
                      Đánh giá từ khách hàng
                    </h2>
                    {hasReviews && (
                      <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-full">
                        <Star size={16} className="text-yellow-500 fill-yellow-500" />
                        <span className="font-bold text-stone-800">{service.reviews?.summary?.average?.toFixed(1) || '5.0'}</span>
                        <span className="text-gray-500 text-sm">({service.reviews?.summary?.total})</span>
                      </div>
                    )}
                  </div>

                  {hasReviews ? (
                    <div className="space-y-4">
                      {service.reviews.list.slice(0, 5).map((review: any) => (
                        <div key={review.id} className="bg-gray-50 rounded-xl p-5">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center">
                              <span className="text-amber-600 font-medium text-sm">
                                {review.KHACHHANG?.ho_ten?.charAt(0) || 'K'}
                              </span>
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-800">{review.KHACHHANG?.ho_ten}</h4>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    size={12}
                                    className={star <= review.so_sao ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}
                                  />
                                ))}
                              </div>
                            </div>
                            <span className="text-xs text-gray-400 ml-auto">
                              {new Date(review.created_at).toLocaleDateString('vi-VN')}
                            </span>
                          </div>
                          <p className="text-gray-600 text-sm leading-relaxed">{review.noi_dung}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-xl p-8 text-center">
                      <MessageCircle size={48} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500 font-medium">Chưa có đánh giá nào</p>
                      <p className="text-gray-400 text-sm mt-1">Hãy là người đầu tiên đánh giá dịch vụ này</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right column - Booking card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Price Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-amber-100">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-100 to-amber-200 rounded-2xl mb-4">
                    <Flower2 className="w-8 h-8 text-amber-600" />
                  </div>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-amber-700">
                      {service.gia?.toLocaleString()}
                    </span>
                    <span className="text-gray-400">đ</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">/ liệu trình</p>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-sm py-2 border-b border-gray-100">
                    <span className="text-gray-500">Thời gian thực hiện</span>
                    <span className="font-medium text-gray-800">{service.thoi_gian} phút</span>
                  </div>
                  <div className="flex items-center justify-between text-sm py-2 border-b border-gray-100">
                    <span className="text-gray-500">Bảo hành dịch vụ</span>
                    <span className="font-medium text-green-600">7 ngày</span>
                  </div>
                  <div className="flex items-center justify-between text-sm py-2">
                    <span className="text-gray-500">Tích lũy điểm</span>
                    <span className="font-medium text-amber-600">+{Math.floor(service.gia / 1000)} điểm</span>
                  </div>
                </div>

                {/* ✅ Hai nút Thêm vào giỏ và Đặt lịch */}
                <div className="flex gap-3 mb-4">
                  {!isInCart(service.id) ? (
                    <button
                      onClick={handleAddToCart}
                      className="flex-1 border-2 border-amber-600 text-amber-600 py-3 rounded-xl font-semibold hover:bg-amber-50 transition flex items-center justify-center gap-2"
                    >
                      <ShoppingBag size={18} /> Thêm vào giỏ
                    </button>
                  ) : (
                    <Link
                      to="/cart"
                      className="flex-1 bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
                    >
                      Đã có trong giỏ
                    </Link>
                  )}
                  
                  <button
                    onClick={handleBooking}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition"
                  >
                    Đặt lịch ngay
                  </button>
                </div>

                {!user && (
                  <p className="text-sm text-center mt-4 text-gray-500">
                    Vui lòng{' '}
                    <Link to="/login" className="text-amber-600 hover:underline font-medium">
                      đăng nhập
                    </Link>{' '}
                    để đặt lịch
                  </p>
                )}
              </div>

              {/* Trust Badge */}
              <div className="bg-white rounded-2xl shadow-sm p-5 text-center border border-gray-100">
                <div className="flex justify-center gap-4 mb-3">
                  <Shield size={24} className="text-amber-500" />
                  <Award size={24} className="text-amber-500" />
                  <Sparkles size={24} className="text-amber-500" />
                </div>
                <p className="text-xs text-gray-500">
                  Cam kết chất lượng hàng đầu, hoàn tiền 100% nếu không hài lòng
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetailPage;