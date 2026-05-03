// src/components/layout/Footer.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin, Clock, Heart, ChevronRight } from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: 'Trang chủ', href: '/' },
    { name: 'Dịch vụ', href: '/services' },
    { name: 'Đánh giá', href: '/reviews' },
    { name: 'Về chúng tôi', href: '/about' },
    { name: 'Liên hệ', href: '/contact' },
  ];

  // ✅ Sửa link: thêm query parameter ?category= để lọc đúng danh mục
  const serviceLinks = [
    { name: 'Massage body', href: '/services?category=MASSAGE' },
    { name: 'Chăm sóc da', href: '/services?category=DA_MAT' },
    { name: 'Nail', href: '/services?category=NAIL' },
    { name: 'Triệt lông', href: '/services?category=TRIET_LONG' },
    { name: 'Chăm sóc body', href: '/services?category=BODY' },
  ];

  const contactInfo = [
    { icon: MapPin, text: '123 Lê Lợi, Quận 1, TP. Hồ Chí Minh' },
    { icon: Phone, text: '1900 1234' },
    { icon: Mail, text: 'support@kieutrinhspa.com' },
    { icon: Clock, text: '8:00 - 20:00 (Tất cả các ngày)' },
  ];

  const socialLinks = [
    { icon: Facebook, href: '#', color: 'hover:bg-[#1877f2]' },
    { icon: Instagram, href: '#', color: 'hover:bg-[#e4405f]' },
    { icon: Twitter, href: '#', color: 'hover:bg-[#1da1f2]' },
    { icon: Youtube, href: '#', color: 'hover:bg-[#ff0000]' },
  ];

  return (
    <footer className="bg-stone-900 text-stone-300">
      <div className="container-custom py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-amber-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">K</span>
              </div>
              <div>
                <span className="text-2xl font-bold text-amber-500">Kiều Trinh</span>
                <span className="text-2xl font-light text-white">Spa</span>
                <p className="text-[10px] text-stone-400 -mt-1">Tinh hoa làm đẹp</p>
              </div>
            </div>
            <p className="text-stone-400 text-sm leading-relaxed mb-6">
              Nơi bạn tìm thấy sự cân bằng giữa cơ thể và tâm trí. 
              Chúng tôi mang đến những liệu trình chăm sóc sức khỏe và sắc đẹp hàng đầu.
            </p>
            <div className="flex space-x-3">
              {socialLinks.map((social, idx) => (
                <a
                  key={idx}
                  href={social.href}
                  className={`w-10 h-10 bg-stone-800 rounded-full flex items-center justify-center hover:text-white transition-all duration-300 ${social.color}`}
                >
                  <social.icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-6">Liên kết nhanh</h3>
            <ul className="space-y-3">
              {quickLinks.map((link, idx) => (
                <li key={idx}>
                  <Link to={link.href} className="text-stone-400 hover:text-amber-400 transition flex items-center gap-2 group">
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-6">Dịch vụ</h3>
            <ul className="space-y-3">
              {serviceLinks.map((link, idx) => (
                <li key={idx}>
                  <Link to={link.href} className="text-stone-400 hover:text-amber-400 transition flex items-center gap-2 group">
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white text-lg font-semibold mb-6">Thông tin liên hệ</h3>
            <ul className="space-y-4">
              {contactInfo.map((info, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <info.icon size={18} className="text-amber-500 mt-0.5 flex-shrink-0" />
                  <span className="text-stone-400 text-sm">{info.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div className="border-t border-stone-800 mt-12 pt-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-white text-lg font-semibold mb-2">Đăng ký nhận tin</h3>
              <p className="text-stone-400 text-sm">Nhận ưu đãi đặc biệt và thông tin mới nhất từ chúng tôi</p>
            </div>
            <div className="flex">
              <input
                type="email"
                placeholder="Email của bạn"
                className="flex-1 px-5 py-3 bg-stone-800 border border-stone-700 rounded-l-lg focus:outline-none focus:border-amber-500 text-white"
              />
              <button className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-r-lg transition font-medium">
                Đăng ký
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-stone-800 py-6">
        <div className="container-custom flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-stone-400 text-sm text-center">
            © {currentYear} Kiều Trinh Spa. Tất cả các quyền được bảo lưu.
          </p>
          <div className="flex gap-6">
            <Link to="/privacy" className="text-stone-400 hover:text-amber-400 text-sm transition">Chính sách bảo mật</Link>
            <Link to="/terms" className="text-stone-400 hover:text-amber-400 text-sm transition">Điều khoản sử dụng</Link>
            <Link to="/sitemap" className="text-stone-400 hover:text-amber-400 text-sm transition">Sitemap</Link>
          </div>
          <p className="text-stone-500 text-xs">
            Made with <Heart size={12} className="inline text-red-500" /> by Kiều Trinh Team
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;