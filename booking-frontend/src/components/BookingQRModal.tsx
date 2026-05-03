// frontend/src/components/BookingQRModal.tsx
import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface BookingQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  branchId?: number;
  serviceId?: number;
}

const BookingQRModal: React.FC<BookingQRModalProps> = ({ isOpen, onClose, branchId, serviceId }) => {
  if (!isOpen) return null;

  // Tạo URL đặt lịch với tham số (nếu có)
  let bookingUrl = `${window.location.origin}/booking`;
  if (branchId) {
    bookingUrl += `?branch=${branchId}`;
  }
  if (serviceId) {
    bookingUrl += `${branchId ? '&' : '?'}service=${serviceId}`;
  }

  const handleDownload = () => {
    const canvas = document.getElementById('booking-qr-canvas') as HTMLCanvasElement;
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'booking-qr.png';
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-xl font-bold text-stone-800">📱 Mã QR đặt lịch nhanh</h3>
            <p className="text-xs text-gray-400 mt-1">Quét mã để đặt lịch ngay</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
            <X size={20} />
          </button>
        </div>
        
        <div className="text-center">
          <div className="bg-white p-4 rounded-xl inline-block mx-auto border border-gray-200">
            <QRCodeSVG
              id="booking-qr-canvas"
              value={bookingUrl}
              size={220}
              bgColor="#ffffff"
              fgColor="#d97706"
              level="H"
              includeMargin={true}
            />
          </div>
          <p className="text-sm font-medium text-stone-700 mt-4">
            🔗 {bookingUrl}
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Quét mã QR bằng camera điện thoại để mở trang đặt lịch
          </p>
          <div className="flex gap-3 mt-4">
            <button
              onClick={handleDownload}
              className="flex-1 bg-amber-600 text-white py-2 rounded-lg hover:bg-amber-700 transition flex items-center justify-center gap-2"
            >
              <Download size={16} /> Tải mã QR
            </button>
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: 'Đặt lịch Kiều Trinh Spa',
                    text: 'Đặt lịch nhanh tại Kiều Trinh Spa',
                    url: bookingUrl,
                  });
                } else {
                  navigator.clipboard.writeText(bookingUrl);
                  toast.success('Đã sao chép link đặt lịch');
                }
              }}
              className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition flex items-center justify-center gap-2"
            >
              <Share2 size={16} /> Chia sẻ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingQRModal;