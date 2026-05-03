import { Request, Response } from 'express';

export const uploadReviewImage = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Không có file được upload' });
    }
    
    // Tạo URL truy cập ảnh (có thể lưu đường dẫn tương đối hoặc tuyệt đối)
    const imageUrl = `/uploads/${req.file.filename}`;
    
    res.json({ 
      success: true, 
      url: imageUrl,
      message: 'Upload ảnh thành công'
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ success: false, message: 'Upload thất bại' });
  }
};