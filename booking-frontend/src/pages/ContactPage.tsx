import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Facebook, Instagram, Twitter, Send, CheckCircle, AlertCircle, Sparkles, Heart, Award, Shield } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const branches = [
    {
      id: 1,
      name: 'Kiều Trinh Spa - Cầu Giấy',
      address: 'Số 25 Trần Thái Tông, Cầu Giấy, Hà Nội',
      phone: '0988 888 001',
      email: 'caugiay@kieutrinhspa.com',
      mapUrl: 'https://maps.google.com/?q=25+Trần+Thái+Tông+Cầu+Giấy+Hà+Nội',
      hours: '8:00 - 20:00 (Tất cả các ngày)'
    },
    {
      id: 2,
      name: 'Kiều Trinh Spa - Hà Đông',
      address: 'Số 120 Trần Phú, Hà Đông, Hà Nội',
      phone: '0988 888 002',
      email: 'hadong@kieutrinhspa.com',
      mapUrl: 'https://maps.google.com/?q=120+Trần+Phú+Hà+Đông+Hà+Nội',
      hours: '8:00 - 20:00 (Tất cả các ngày)'
    }
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await api.post('/contact/send', formData);
      setSubmitted(true);
      toast.success('Gửi liên hệ thành công! Chúng tôi sẽ phản hồi sớm nhất.');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (error) {
      toast.error('Gửi liên hệ thất bại. Vui lòng thử lại sau!');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-stone-50 via-white to-amber-50/30 min-h-screen py-12">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-100 to-amber-200 rounded-2xl mb-4 shadow-md">
            <Sparkles className="w-8 h-8 text-amber-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-light text-stone-800 mb-3">Liên hệ với chúng tôi</h1>
          <div className="w-20 h-0.5 bg-gradient-to-r from-amber-400 to-amber-600 mx-auto rounded-full"></div>
          <p className="text-gray-500 mt-4 max-w-2xl mx-auto">
            Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn. Hãy liên hệ với chúng tôi qua thông tin dưới đây.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left - Contact Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Hotline Card */}
            <div className="relative overflow-hidden bg-gradient-to-r from-amber-600 to-amber-700 rounded-2xl p-6 text-white shadow-xl group">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition duration-700"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <Phone size={22} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Hotline 24/7</h3>
                    <p className="text-amber-100 text-xs">Hỗ trợ khách hàng</p>
                  </div>
                </div>
                <p className="text-3xl font-bold mb-1">1900 1234</p>
                <p className="text-amber-100 text-sm">Gọi ngay để được tư vấn miễn phí</p>
              </div>
            </div>

            {/* Branch Cards */}
            {branches.map((branch) => (
              <div key={branch.id} className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition">
                    <MapPin size={22} className="text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-stone-800 mb-2 group-hover:text-amber-600 transition">{branch.name}</h3>
                    <p className="text-gray-500 text-sm mb-3 leading-relaxed">{branch.address}</p>
                    <div className="space-y-2 text-sm">
                      <p className="flex items-center gap-2 text-gray-600">
                        <Phone size={14} className="text-amber-500" />
                        <span>{branch.phone}</span>
                      </p>
                      <p className="flex items-center gap-2 text-gray-600">
                        <Mail size={14} className="text-amber-500" />
                        <span>{branch.email}</span>
                      </p>
                      <p className="flex items-center gap-2 text-gray-600">
                        <Clock size={14} className="text-amber-500" />
                        <span>{branch.hours}</span>
                      </p>
                    </div>
                    <a 
                      href={branch.mapUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 mt-3 text-amber-600 text-sm font-medium hover:gap-2 transition-all"
                    >
                      Xem trên bản đồ
                      <span className="text-lg">→</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}

            {/* Social Links */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-stone-800 mb-4 flex items-center gap-2">
                <Heart size={18} className="text-amber-500" />
                Kết nối với chúng tôi
              </h3>
              <div className="flex gap-3">
                <a href="#" className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300 shadow-sm">
                  <Facebook size={18} className="text-white" />
                </a>
                <a href="#" className="w-10 h-10 bg-gradient-to-r from-pink-500 to-pink-600 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300 shadow-sm">
                  <Instagram size={18} className="text-white" />
                </a>
                <a href="#" className="w-10 h-10 bg-gradient-to-r from-sky-500 to-sky-600 rounded-full flex items-center justify-center hover:scale-110 transition-all duration-300 shadow-sm">
                  <Twitter size={18} className="text-white" />
                </a>
              </div>
            </div>

            {/* Trust Badge */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-5 text-center border border-amber-100">
              <div className="flex justify-center gap-3 mb-2">
                <Shield size={20} className="text-amber-600" />
                <Award size={20} className="text-amber-600" />
                <Sparkles size={20} className="text-amber-600" />
              </div>
              <p className="text-xs text-gray-500">Cam kết chất lượng hàng đầu, hoàn tiền 100% nếu không hài lòng</p>
            </div>
          </div>

          {/* Right - Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
              <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <Send size={20} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-white">Gửi tin nhắn cho chúng tôi</h2>
                    <p className="text-amber-100 text-sm">Chúng tôi sẽ phản hồi trong vòng 24h</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {submitted && (
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 animate-fadeIn">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle size={18} className="text-green-600" />
                    </div>
                    <div>
                      <p className="text-green-700 font-medium">Gửi thành công!</p>
                      <p className="text-green-600 text-sm">Cảm ơn bạn đã liên hệ. Chúng tôi sẽ phản hồi sớm nhất.</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Họ và tên <span className="text-amber-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                      placeholder="Nhập họ tên của bạn"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email <span className="text-amber-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                      placeholder="example@email.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                      placeholder="0988 888 888"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Chủ đề <span className="text-amber-500">*</span>
                    </label>
                    <select
                      name="subject"
                      required
                      value={formData.subject}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all cursor-pointer"
                    >
                      <option value="">Chọn chủ đề</option>
                      <option value="Đặt lịch">📅 Đặt lịch</option>
                      <option value="Tư vấn dịch vụ">💆 Tư vấn dịch vụ</option>
                      <option value="Góp ý">💬 Góp ý</option>
                      <option value="Khiếu nại">⚠️ Khiếu nại</option>
                      <option value="Hợp tác">🤝 Hợp tác</option>
                      <option value="Khác">📝 Khác</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nội dung <span className="text-amber-500">*</span>
                  </label>
                  <textarea
                    name="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none"
                    placeholder="Nhập nội dung bạn muốn gửi..."
                  />
                  <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                    <Clock size={10} /> Chúng tôi sẽ phản hồi trong vòng 24 giờ làm việc
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-amber-600 to-amber-700 text-white py-3.5 rounded-xl font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 group"
                >
                  {submitting ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  ) : (
                    <Send size={18} className="group-hover:translate-x-1 transition" />
                  )}
                  {submitting ? 'Đang gửi...' : 'Gửi tin nhắn'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="mt-12">
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
            <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-6 py-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <MapPin size={20} /> Vị trí các chi nhánh
              </h3>
            </div>
            <div className="p-4">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3723.857564277408!2d105.785374!3d21.028755!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ab86b9b6b6b7%3A0x9e9e9e9e9e9e9e9e!2zMjUgVHLhuqduIFRow6FpIFTDtG5nLCBOaOG6rW5oIENo4buvdSwgQ-G6p3UgR2nhuqV5LCBIw6AgTuG7mWksIFZpZXRuYW0!5e0!3m2!1svi!2s!4v1700000000000!5m2!1svi!2s"
                width="100%"
                height="380"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Kiều Trinh Spa Location"
                className="rounded-xl"
              ></iframe>
              <p className="text-center text-sm text-gray-500 mt-3 flex items-center justify-center gap-1">
                <MapPin size={14} className="text-amber-500" />
                Hai chi nhánh của Kiều Trinh Spa tại Hà Nội
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CSS Animation */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ContactPage;