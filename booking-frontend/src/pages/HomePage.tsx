import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { serviceService } from "../services/service.service";
import api from "../services/api";
import {
  Star,
  Clock,
  Shield,
  Sparkles,
  Flower2,
  Leaf,
  Calendar,
  MapPin,
  User,
  ChevronRight,
  Quote,
  Award,
  Heart,
  ShoppingBag,
  X,
  Gift,
} from "lucide-react";
import { useCart } from "../context/CartContext";

// Hàm lấy ảnh từ database (ưu tiên ảnh riêng, fallback theo danh mục)
const getServiceImage = (service: any) => {
  // Ưu tiên dùng ảnh riêng của dịch vụ (nếu có)
  if (service.hinh_anh) {
    return service.hinh_anh;
  }
  
  // Fallback: ảnh theo danh mục
  const categoryImages: Record<string, string> = {
    DA_MAT: "https://images.pexels.com/photos/3822145/pexels-photo-3822145.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop",
    MASSAGE: "https://images.pexels.com/photos/4198155/pexels-photo-4198155.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop",
    NAIL: "https://images.pexels.com/photos/3992872/pexels-photo-3992872.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop",
    TRIET_LONG: "https://images.pexels.com/photos/3992874/pexels-photo-3992874.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop",
    BODY: "https://images.pexels.com/photos/3992873/pexels-photo-3992873.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop",
  };
  
  const categoryName = service.danhmuc?.ten_danh_muc || "DA_MAT";
  return categoryImages[categoryName] || categoryImages.DA_MAT;
};

const DEFAULT_IMAGES = {
  hero: "https://images.pexels.com/photos/3822145/pexels-photo-3822145.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop",
  about: "https://images.pexels.com/photos/3992872/pexels-photo-3992872.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
  gallery1: "https://plus.unsplash.com/premium_photo-1675744019064-55e970095927?w=600&h=400&fit=crop",
  gallery2: "https://plus.unsplash.com/premium_photo-1678449465105-12b495adb755?w=600&h=400&fit=crop",
  gallery3: "https://plus.unsplash.com/premium_photo-1683134294916-473fc738750b?w=600&h=400&fit=crop",
  gallery4: "https://plus.unsplash.com/premium_photo-1723867490491-10519f8ed969?w=600&h=400&fit=crop",
  gallery5: "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=600&h=400&fit=crop",
  gallery6: "https://media.istockphoto.com/id/2268738057/fr/photo/femme-asiatique-en-peignoir-recevant-une-tisane-aux-herbes-dun-spa-dans-une-salle-de-bien.webp?a=1&b=1&s=612x612&w=0&k=20&c=_4HIB8lvzVrUXgj7pUnzO49Q7pbR2unvxmkWcnb05sg=",
  gallery7: "https://images.unsplash.com/photo-1630595271375-5073a6c0638b?w=600&h=400&fit=crop",
  gallery8: "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=600&h=400&fit=crop",
};

const HomePage: React.FC = () => {
  const { user } = useAuth();
  const { addToCart, isInCart } = useCart();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [recommendedServices, setRecommendedServices] = useState([]);
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [showPromoBanner, setShowPromoBanner] = useState(true);

  // Kiểm tra banner đã đóng trong 24h chưa
  useEffect(() => {
    const closed = localStorage.getItem("promoBannerClosed");
    const closedAt = localStorage.getItem("promoBannerClosedAt");
    if (closed && closedAt && Date.now() - parseInt(closedAt) < 24 * 60 * 60 * 1000) {
      setShowPromoBanner(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, []);

  useEffect(() => {
    if (user) {
      loadRecommendations();
      loadVouchers();
    }
  }, [user]);

  const loadServices = async () => {
    try {
      const res = await serviceService.getAll();
      setServices(res.data?.slice(0, 6) || []);
    } catch (error) {
      console.error("Load services error:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async () => {
    try {
      const res = await api.get("/customer/recommendations");
      setRecommendedServices(res.data.data || []);
    } catch (error) {
      console.error("Load recommendations error:", error);
    }
  };

  const loadVouchers = async () => {
    try {
      const res = await api.get("/vouchers/available");
      setVouchers(res.data.data || []);
    } catch (error) {
      console.error("Load vouchers error:", error);
    }
  };

  const handleAddToCart = (service: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      dich_vu_id: service.id,
      ten_dich_vu: service.ten_dich_vu,
      gia: service.gia,
      thoi_gian: service.thoi_gian,
      mo_ta: service.mo_ta,
    });
    toast.success(`🛒 Đã thêm "${service.ten_dich_vu}" vào giỏ hàng`);
  };

  const handleCloseBanner = () => {
    setShowPromoBanner(false);
    localStorage.setItem("promoBannerClosed", "true");
    localStorage.setItem("promoBannerClosedAt", Date.now().toString());
  };

  const getGalleryImage = (index: number) => {
    const galleryImages = [
      DEFAULT_IMAGES.gallery1,
      DEFAULT_IMAGES.gallery2,
      DEFAULT_IMAGES.gallery3,
      DEFAULT_IMAGES.gallery4,
      DEFAULT_IMAGES.gallery5,
      DEFAULT_IMAGES.gallery6,
      DEFAULT_IMAGES.gallery7,
      DEFAULT_IMAGES.gallery8,
    ];
    return galleryImages[index % galleryImages.length];
  };

  const features = [
    {
      icon: Flower2,
      title: "LIỆU TRÌNH TINH HOA",
      description: "Kết hợp tinh hoa phương Đông và công nghệ hiện đại",
      color: "bg-amber-50",
    },
    {
      icon: Leaf,
      title: "KHÔNG GIAN THƯ GIÃN",
      description: "Riêng tư, tĩnh lặng, giao hòa cùng thiên nhiên",
      color: "bg-emerald-50",
    },
    {
      icon: Shield,
      title: "CHUYÊN NGHIỆP - TẬN TÂM",
      description: "Đội ngũ kỹ thuật viên giàu kinh nghiệm, chuyên môn cao",
      color: "bg-amber-50",
    },
  ];

  const testimonials = [
    {
      name: "Nguyễn Thị Hương",
      service: "Massage body",
      rating: 5,
      content:
        "Dịch vụ tuyệt vời! Không gian thư giãn, nhân viên nhiệt tình. Sau buổi massage cơ thể tôi hoàn toàn thư thái.",
      avatar: "https://randomuser.me/api/portraits/women/1.jpg",
    },
    {
      name: "Trần Văn Nam",
      service: "Chăm sóc da",
      rating: 5,
      content:
        "Liệu trình chăm sóc da chuyên nghiệp, làn da tôi đã cải thiện rõ rệt. Nhân viên tư vấn rất kỹ.",
      avatar: "https://randomuser.me/api/portraits/men/2.jpg",
    },
    {
      name: "Lê Thị Mai",
      service: "Nail",
      rating: 5,
      content:
        "Mẫu nail đẹp, nhân viên tỉ mỉ, không gian sạch sẽ. Tôi rất hài lòng và sẽ giới thiệu bạn bè.",
      avatar: "https://randomuser.me/api/portraits/women/3.jpg",
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      {/* Promo Banner */}
      {showPromoBanner && (
        <div className="relative bg-gradient-to-r from-amber-600 to-amber-700 text-white overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          </div>
          <div className="container-custom py-3 relative z-10">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap justify-center">
                <Gift size={20} />
                <p className="text-sm font-medium">
                  🎁 Ưu đãi đặc biệt tháng 5! Giảm 20% cho tất cả dịch vụ
                </p>
                <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-mono">
                  SUMMER20
                </span>
                <span className="text-xs text-amber-200">Hết hạn: 31/05/2026</span>
              </div>
              <button
                onClick={handleCloseBanner}
                className="text-white/70 hover:text-white transition"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section với Video */}
      <section className="relative min-h-screen flex items-center">
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
            poster={DEFAULT_IMAGES.hero}
          >
            <source src="/videos/spa-hero.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30"></div>
        </div>
        <div className="relative z-10 container-custom text-white">
          <div className="max-w-3xl">
            <div className="inline-block px-4 py-1 border border-amber-400 rounded-full text-sm mb-6 backdrop-blur-sm">
              ✨ Kiều Trinh Spa – Tinh hoa làm đẹp
            </div>
            <h1 className="text-5xl md:text-7xl font-light mb-6 leading-tight">
              Vẻ Đẹp Kiều Trinh
              <br />
              <span className="text-amber-400 font-medium">Tỏa Sáng Tự Nhiên</span>
            </h1>
            <p className="text-lg md:text-xl max-w-2xl mb-10 text-stone-200 leading-relaxed">
              Trải nghiệm liệu trình chăm sóc sắc đẹp và thư giãn hàng đầu, nơi bạn được nâng niu và tỏa sáng.
            </p>
            <div className="flex flex-col sm:flex-row gap-5">
              <Link
                to="/booking"
                className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-4 rounded-full transition flex items-center justify-center gap-2 text-lg font-medium shadow-lg"
              >
                <Calendar size={22} />
                Đặt lịch ngay
              </Link>
              <Link
                to="/services"
                className="border-2 border-white hover:bg-white hover:text-stone-800 px-8 py-4 rounded-full transition flex items-center justify-center gap-2 text-lg font-medium"
              >
                <Sparkles size={22} />
                Khám phá dịch vụ
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
            <div className="w-1 h-2 bg-white rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 bg-stone-50">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl">
                <img
                  src={DEFAULT_IMAGES.about}
                  alt="Spa interior"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
              </div>
              <div className="absolute -bottom-6 -right-6 bg-amber-600 text-white p-6 rounded-2xl shadow-xl">
                <div className="text-3xl font-bold">3+</div>
                <div className="text-sm">Năm kinh nghiệm</div>
              </div>
            </div>
            <div>
              <div className="inline-block px-4 py-1 bg-amber-100 text-amber-700 rounded-full text-sm mb-4">
                Về chúng tôi
              </div>
              <h2 className="text-3xl md:text-4xl font-light text-stone-800 mb-6">
                Kiều Trinh Spa
                <br />
                <span className="font-medium text-amber-700">
                  Nơi bạn tìm lại sự cân bằng
                </span>
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                Chào mừng đến với Kiều Trinh Spa – thương hiệu làm đẹp uy tín tại Hà Nội. Chúng tôi tự hào mang đến những liệu trình chăm sóc da, massage, nail, triệt lông và body đạt chuẩn quốc tế, kết hợp giữa tinh hoa phương Đông và công nghệ hiện đại.
              </p>
              <p className="text-gray-600 leading-relaxed mb-8">
                Không gian sang trọng, riêng tư cùng đội ngũ chuyên viên lành nghề sẽ mang đến cho bạn trải nghiệm thư giãn tuyệt vời nhất.
              </p>
              <div className="flex items-center gap-6">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <img
                      key={i}
                      src={`https://randomuser.me/api/portraits/women/${i}.jpg`}
                      alt="Staff"
                      className="w-10 h-10 rounded-full border-2 border-white object-cover"
                    />
                  ))}
                </div>
                <div className="text-sm text-gray-600">
                  <span className="font-bold text-amber-700">50+</span> nhân viên chuyên nghiệp
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-light text-stone-800 mb-4">
              Giá trị cốt lõi
            </h2>
            <div className="w-20 h-0.5 bg-amber-500 mx-auto mb-6"></div>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Chúng tôi cam kết mang đến những trải nghiệm tốt nhất cho khách hàng
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group p-8 rounded-2xl hover:shadow-xl transition-all duration-300">
                <div className={`w-20 h-20 ${feature.color} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition`}>
                  <feature.icon className="w-10 h-10 text-amber-700" />
                </div>
                <h3 className="text-lg font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-500 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services - Nổi bật */}
      <section className="py-24 bg-stone-50">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-light text-stone-800 mb-4">
              Dịch vụ nổi bật tại Kiều Trinh
            </h2>
            <div className="w-20 h-0.5 bg-amber-500 mx-auto mb-6"></div>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Những liệu trình được yêu thích nhất, chăm sóc bạn từ ngoại hình đến tinh thần
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service: any) => {
              const categoryName = service.danhmuc?.ten_danh_muc || "DA_MAT";
              const imageUrl = getServiceImage(service);
              return (
                <Link
                  key={service.id}
                  to={`/services/${service.id}`}
                  className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
                >
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={service.ten_dich_vu}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex items-end justify-start p-4">
                      <span className="text-white font-medium">Chi tiết →</span>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm text-gray-600">5.0</span>
                        <span className="text-xs text-gray-400">(120+)</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-400 text-sm">
                        <Clock size={14} />
                        <span>{service.thoi_gian} phút</span>
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold mb-2 group-hover:text-amber-700 transition">
                      {service.ten_dich_vu}
                    </h3>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-4">{service.mo_ta}</p>
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-2xl font-bold text-amber-700">{service.gia?.toLocaleString()}đ</span>
                        <span className="text-sm text-gray-400 ml-1">/ liệu trình</span>
                      </div>
                      {!isInCart(service.id) ? (
                        <button
                          onClick={(e) => handleAddToCart(service, e)}
                          className="p-2 rounded-full bg-stone-100 text-stone-500 hover:bg-amber-600 hover:text-white transition"
                        >
                          <ShoppingBag size={16} />
                        </button>
                      ) : (
                        <Link
                          to="/cart"
                          onClick={(e) => e.stopPropagation()}
                          className="p-2 rounded-full bg-amber-100 text-amber-600 hover:bg-amber-600 hover:text-white transition"
                        >
                          <ShoppingBag size={16} />
                        </Link>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="text-center mt-12">
            <Link to="/services" className="inline-flex items-center gap-2 text-amber-700 border-b-2 border-amber-700 pb-1 hover:gap-3 transition-all">
              Xem tất cả dịch vụ
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Recommendations - Chỉ hiển thị khi có user */}
      {user && recommendedServices.length > 0 && (
        <section className="py-16 bg-gradient-to-r from-amber-50 to-amber-100/30">
          <div className="container-custom">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={24} className="text-amber-500" />
                  <h2 className="text-2xl font-light text-stone-800">Dành riêng cho bạn</h2>
                </div>
                <p className="text-gray-500">Dựa trên lịch sử đặt lịch, chúng tôi gợi ý:</p>
              </div>
              <Link to="/services" className="text-amber-600 hover:text-amber-700 text-sm">Xem tất cả →</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recommendedServices.map((service: any) => (
                <Link key={service.id} to={`/services/${service.id}`} className="group bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition">
                  <h3 className="font-semibold text-stone-800 group-hover:text-amber-600 transition">{service.ten_dich_vu}</h3>
                  <p className="text-gray-500 text-sm mt-1 line-clamp-2">{service.mo_ta}</p>
                  <div className="flex justify-between items-center mt-3">
                    <div>
                      <span className="text-2xl font-bold text-amber-600">{service.gia?.toLocaleString()}đ</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-400">{service.thoi_gian} phút</span>
                      {!isInCart(service.id) ? (
                        <button
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAddToCart(service, e); }}
                          className="p-1.5 rounded-full bg-stone-100 text-stone-500 hover:bg-amber-600 hover:text-white transition"
                        >
                          <ShoppingBag size={14} />
                        </button>
                      ) : (
                        <Link to="/cart" onClick={(e) => e.stopPropagation()} className="p-1.5 rounded-full bg-amber-100 text-amber-600 hover:bg-amber-600 hover:text-white transition">
                          <ShoppingBag size={14} />
                        </Link>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Voucher Banner */}
      {!user && vouchers.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white py-3 px-4 text-center">
          <p className="text-sm">
            🎁 Ưu đãi đặc biệt! Nhập mã{" "}
            <span className="font-bold">{vouchers[0]?.ma_voucher}</span> để nhận giảm {vouchers[0]?.gia_tri}%
          </p>
        </div>
      )}

      {/* Gallery */}
      <section className="py-20 bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-light text-stone-800 mb-4">Không gian thư giãn tại Kiều Trinh</h2>
            <div className="w-20 h-0.5 bg-amber-500 mx-auto mb-6"></div>
            <p className="text-gray-600 max-w-2xl mx-auto">Thiết kế tinh tế, sang trọng, mang đến cảm giác thư thái ngay từ khoảnh khắc đầu tiên</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div
                key={i}
                className={`relative overflow-hidden rounded-xl group cursor-pointer ${i === 0 ? "col-span-2 row-span-2" : ""}`}
              >
                <img
                  src={getGalleryImage(i)}
                  alt="Spa space"
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  style={{ minHeight: i === 0 ? "300px" : "150px" }}
                />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-stone-50">
        <div className="container-custom">
          <div className="text-center mb-16">
            <Quote className="w-12 h-12 text-amber-400 mx-auto mb-4" />
            <h2 className="text-3xl md:text-4xl font-light text-stone-800 mb-4">Khách hàng nói về Kiều Trinh</h2>
            <div className="w-20 h-0.5 bg-amber-500 mx-auto mb-6"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300">
                <div className="flex items-center gap-4 mb-6">
                  <img src={testimonial.avatar} alt={testimonial.name} className="w-14 h-14 rounded-full object-cover" />
                  <div>
                    <h4 className="font-semibold text-stone-800">{testimonial.name}</h4>
                    <p className="text-sm text-gray-500">{testimonial.service}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {[...Array(5)].map((_, i) => (<Star key={i} className="w-3 h-3 text-yellow-500 fill-yellow-500" />))}
                    </div>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed italic">"{testimonial.content}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-amber-800 to-amber-600 text-white">
        <div className="container-custom text-center">
          <h2 className="text-3xl md:text-4xl font-light mb-4">
            Sẵn sàng trải nghiệm vẻ đẹp Kiều Trinh?
          </h2>
          <p className="text-amber-100 mb-8 max-w-2xl mx-auto">
            Đặt lịch ngay hôm nay để nhận ưu đãi đặc biệt dành cho khách hàng mới
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/booking"
              className="bg-white text-amber-800 px-8 py-3 rounded-full font-semibold hover:bg-amber-50 transition shadow-lg"
            >
              Đặt lịch ngay
            </Link>
            <Link
              to="/services"
              className="border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white/10 transition"
            >
              Xem bảng giá
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;