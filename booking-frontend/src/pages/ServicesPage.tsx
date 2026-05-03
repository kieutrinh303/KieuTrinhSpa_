import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { serviceService } from "../services/service.service";
import { useCart } from "../context/CartContext";
import { toast } from "react-hot-toast";
import {
  Search,
  Scissors,
  Star,
  Clock,
  MapPin,
  Filter,
  Heart,
  ShoppingBag,
  Loader2,
  ChevronRight,
} from "lucide-react";

// ✅ Hàm lấy ảnh từ database hoặc fallback theo danh mục
const getServiceImage = (service: any) => {
  // Ưu tiên dùng ảnh riêng của dịch vụ (nếu có)
  if (service.hinh_anh) {
    return service.hinh_anh;
  }

  // Fallback: ảnh theo danh mục
  const categoryImages: Record<string, string> = {
    DA_MAT:
      "https://images.pexels.com/photos/3822145/pexels-photo-3822145.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop",
    MASSAGE:
      "https://images.pexels.com/photos/4198155/pexels-photo-4198155.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop",
    NAIL: "https://images.pexels.com/photos/3992872/pexels-photo-3992872.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop",
    TRIET_LONG:
      "https://images.pexels.com/photos/3992874/pexels-photo-3992874.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop",
    BODY: "https://images.pexels.com/photos/3992873/pexels-photo-3992873.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop",
  };

  const categoryName = service.danhmuc?.ten_danh_muc || "DA_MAT";
  return categoryImages[categoryName] || categoryImages.DA_MAT;
};

const ServicesPage: React.FC = () => {
  const [services, setServices] = useState<any[]>([]);
  const [filteredServices, setFilteredServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart, isInCart } = useCart();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryParam = params.get("category");
    if (categoryParam && categories.length > 0) {
      const matchedCat = categories.find(
        (cat) => cat.ten_danh_muc === categoryParam
      );
      if (matchedCat) {
        setSelectedCategory(matchedCat.id.toString());
      }
    }
  }, [categories, location.search]);

  useEffect(() => {
    loadServices();
    loadCategories();
  }, []);

  useEffect(() => {
    filterServices();
  }, [searchTerm, selectedCategory, services]);

  const loadServices = async () => {
    try {
      const res = await serviceService.getAll();
      setServices(res.data || []);
      setFilteredServices(res.data || []);
    } catch (error) {
      console.error("Load services error:", error);
      toast.error("Không thể tải danh sách dịch vụ");
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await serviceService.getCategories();
      setCategories(res.data || []);
    } catch (error) {
      console.error("Load categories error:", error);
    }
  };

  const filterServices = () => {
    let filtered = [...services];
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (s) => s.danh_muc_id === parseInt(selectedCategory)
      );
    }
    if (searchTerm) {
      filtered = filtered.filter(
        (s) =>
          s.ten_dich_vu.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.mo_ta?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredServices(filtered);
  };

  const handleAddToCart = (service: any, e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart({
      dich_vu_id: service.id,
      ten_dich_vu: service.ten_dich_vu,
      gia: service.gia,
      thoi_gian: service.thoi_gian,
      mo_ta: service.mo_ta,
    });
    toast.success(`Đã thêm "${service.ten_dich_vu}" vào giỏ hàng`);
  };

  const handleServiceClick = (serviceId: number) => {
    navigate(`/services/${serviceId}`);
  };

  const getCategoryDisplayName = (code: string) => {
    const map: Record<string, string> = {
      DA_MAT: "Da mặt",
      MASSAGE: "Massage",
      NAIL: "Nail",
      TRIET_LONG: "Triệt lông",
      BODY: "Body",
    };
    return map[code] || code;
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-stone-50 via-white to-amber-50/30 min-h-screen py-12">
        <div className="container-custom">
          <div className="text-center mb-12">
            <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto animate-pulse"></div>
            <div className="h-8 bg-gray-200 rounded w-64 mx-auto mt-4 animate-pulse"></div>
            <div className="w-24 h-1 bg-gray-200 mx-auto mt-4 animate-pulse"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse"
              >
                <div className="h-48 bg-gray-200"></div>
                <div className="p-5">
                  <div className="h-5 bg-gray-200 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
                  <div className="flex justify-between">
                    <div className="h-6 bg-gray-200 rounded w-24"></div>
                    <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-stone-50 via-white to-amber-50/30 min-h-screen py-12">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-light text-stone-800 mb-4">
            Dịch vụ của chúng tôi
          </h1>
          <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full mb-4"></div>
          <p className="text-gray-500 max-w-2xl mx-auto">
            Trải nghiệm những liệu trình chăm sóc sắc đẹp hàng đầu với đội ngũ
            chuyên viên giàu kinh nghiệm
          </p>
        </div>

        <div className="max-w-4xl mx-auto mb-10">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Tìm kiếm dịch vụ..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="relative w-full md:w-64">
              <Filter
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400"
                size={16}
              />
              <select
                className="w-full pl-9 pr-4 py-2.5 border border-stone-200 rounded-lg focus:ring-1 focus:ring-stone-400 appearance-none bg-white cursor-pointer text-sm"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="all">Tất cả danh mục</option>
                {categories.map((cat: any) => (
                  <option key={cat.id} value={cat.id}>
                    {getCategoryDisplayName(cat.ten_danh_muc)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredServices.length === 0 ? (
          <div className="text-center py-20">
            <Scissors size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">
              Không tìm thấy dịch vụ phù hợp
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => {
              const imageUrl = getServiceImage(service);
              return (
                <div
                  key={service.id}
                  className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-amber-200 cursor-pointer"
                  onClick={() => handleServiceClick(service.id)}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={service.ten_dich_vu}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                    />
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur rounded-full px-2 py-1 text-xs font-medium text-amber-600 shadow-sm">
                      {service.thoi_gian} phút
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-stone-800 group-hover:text-amber-600 transition line-clamp-1">
                        {service.ten_dich_vu}
                      </h3>
                      <div className="flex items-center gap-0.5">
                        <Star
                          size={14}
                          className="text-yellow-400 fill-yellow-400"
                        />
                        <span className="text-sm text-gray-600">
                          {service.avgRating || "5.0"}
                        </span>
                      </div>
                    </div>

                    <p className="text-gray-500 text-sm line-clamp-2 mb-3">
                      {service.mo_ta ||
                        "Trải nghiệm dịch vụ chuyên nghiệp với đội ngũ chuyên viên giàu kinh nghiệm"}
                    </p>

                    <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                      <div>
                        <span className="text-xl font-bold text-amber-600">
                          {service.gia?.toLocaleString()}đ
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {!isInCart(service.id) ? (
                          <button
                            onClick={(e) => handleAddToCart(service, e)}
                            className="p-2 rounded-full bg-gray-100 text-gray-500 hover:bg-amber-500 hover:text-white transition-all duration-200"
                            title="Thêm vào giỏ"
                          >
                            <ShoppingBag size={16} />
                          </button>
                        ) : (
                          <Link
                            to="/cart"
                            onClick={(e) => e.stopPropagation()}
                            className="p-2 rounded-full bg-emerald-500 text-white hover:bg-emerald-600 transition-all duration-200 shadow-sm flex items-center justify-center"
                            title="Đã có trong giỏ"
                          >
                            <ShoppingBag size={16} />
                          </Link>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleServiceClick(service.id);
                          }}
                          className="flex items-center gap-1 text-amber-600 group-hover:translate-x-1 transition font-medium text-sm"
                        >
                          Chi tiết
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ServicesPage;
