
CREATE DATABASE IF NOT EXISTS booking_system;
USE booking_system;

-- ===============================
-- 1. VAITRO
-- ===============================
CREATE TABLE VAITRO (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(50) UNIQUE NOT NULL
);

-- ===============================
-- 2. TAIKHOAN
-- ===============================
CREATE TABLE TAIKHOAN (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,  -- Vẫn giữ tên cột nhưng sẽ lưu plain text
    role_id INT NOT NULL,
    status ENUM('ACTIVE','INACTIVE','BLOCKED') DEFAULT 'ACTIVE',
    last_login DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES VAITRO(id)
);

-- ===============================
-- 3. CHINHANH
-- ===============================
CREATE TABLE CHINHANH (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ten_chi_nhanh VARCHAR(255),
    dia_chi TEXT,
    sdt VARCHAR(20),
    lat DECIMAL(10,8),
    lng DECIMAL(11,8),
    trang_thai ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE'
);

-- ===============================
-- 4. KHACHHANG
-- ===============================
CREATE TABLE KHACHHANG (
    id INT AUTO_INCREMENT PRIMARY KEY,
    account_id INT UNIQUE,
    ho_ten VARCHAR(255),
    sdt VARCHAR(20),
    gioi_tinh ENUM('NAM','NU','KHAC'),
    ngay_sinh DATE,
    diem_thuong INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES TAIKHOAN(id)
);

-- ===============================
-- 5. NHANVIEN
-- ===============================
CREATE TABLE NHANVIEN (
    id INT AUTO_INCREMENT PRIMARY KEY,
    account_id INT UNIQUE,
    chi_nhanh_id INT,
    ho_ten VARCHAR(255),
    sdt VARCHAR(20),
    chuc_vu VARCHAR(100),
    mo_ta TEXT,
    trang_thai ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES TAIKHOAN(id),
    FOREIGN KEY (chi_nhanh_id) REFERENCES CHINHANH(id)
);

-- ===============================
-- 6. DANHMUC
-- ===============================
CREATE TABLE DANHMUC (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ten_danh_muc VARCHAR(255),
    trang_thai ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE'
);

-- ===============================
-- 7. DICHVU
-- ===============================
CREATE TABLE DICHVU (
    id INT AUTO_INCREMENT PRIMARY KEY,
    danh_muc_id INT,
    ten_dich_vu VARCHAR(255),
    gia INT,
    thoi_gian INT,
    mo_ta TEXT,
    trang_thai ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
    FOREIGN KEY (danh_muc_id) REFERENCES DANHMUC(id)
);

-- ===============================
-- 8. CHINHANH_DICHVU (N-N)
-- ===============================
CREATE TABLE CHINHANH_DICHVU (
    chi_nhanh_id INT,
    dich_vu_id INT,
    PRIMARY KEY (chi_nhanh_id, dich_vu_id),
    FOREIGN KEY (chi_nhanh_id) REFERENCES CHINHANH(id),
    FOREIGN KEY (dich_vu_id) REFERENCES DICHVU(id)
);

-- ===============================
-- 9. NHANVIEN_DICHVU (N-N)
-- ===============================
CREATE TABLE NHANVIEN_DICHVU (
    nhan_vien_id INT,
    dich_vu_id INT,
    PRIMARY KEY (nhan_vien_id, dich_vu_id),
    FOREIGN KEY (nhan_vien_id) REFERENCES NHANVIEN(id),
    FOREIGN KEY (dich_vu_id) REFERENCES DICHVU(id)
);

-- ===============================
-- 10. LICH_HEN
-- ===============================
CREATE TABLE LICH_HEN (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ma_lich_hen VARCHAR(50) UNIQUE,
    khach_hang_id INT,
    chi_nhanh_id INT,
    dich_vu_id INT,
    nhan_vien_id INT,
    ngay DATETIME,
    trang_thai ENUM('PENDING','CONFIRMED','COMPLETED','CANCELLED') DEFAULT 'PENDING',
    ghi_chu TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (khach_hang_id) REFERENCES KHACHHANG(id),
    FOREIGN KEY (chi_nhanh_id) REFERENCES CHINHANH(id),
    FOREIGN KEY (dich_vu_id) REFERENCES DICHVU(id),
    FOREIGN KEY (nhan_vien_id) REFERENCES NHANVIEN(id)
);

-- ===============================
-- 11. VOUCHER
-- ===============================
CREATE TABLE VOUCHER (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ma_voucher VARCHAR(50) UNIQUE NOT NULL,
    ten_voucher VARCHAR(255),
    loai_giam ENUM('PERCENT','FIXED'),
    gia_tri INT,
    giam_toi_da INT,
    don_hang_toi_thieu INT DEFAULT 0,
    so_luong INT DEFAULT 0,
    da_su_dung INT DEFAULT 0,
    ngay_bat_dau DATETIME,
    ngay_ket_thuc DATETIME,
    trang_thai ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE VOUCHER_DICHVU (
    voucher_id INT,
    dich_vu_id INT,
    PRIMARY KEY (voucher_id, dich_vu_id),
    FOREIGN KEY (voucher_id) REFERENCES VOUCHER(id),
    FOREIGN KEY (dich_vu_id) REFERENCES DICHVU(id)
);

CREATE TABLE VOUCHER_KHACHHANG (
    voucher_id INT,
    khach_hang_id INT,
    da_su_dung BOOLEAN DEFAULT FALSE,
    used_at DATETIME,
    PRIMARY KEY (voucher_id, khach_hang_id),
    FOREIGN KEY (voucher_id) REFERENCES VOUCHER(id),
    FOREIGN KEY (khach_hang_id) REFERENCES KHACHHANG(id)
);

-- ===============================
-- 12. HOADON
-- ===============================
CREATE TABLE HOADON (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lich_hen_id INT UNIQUE,
    voucher_id INT NULL,
    tong_tien INT,
    giam_gia INT DEFAULT 0,
    diem_su_dung INT DEFAULT 0,
    tien_giam_tu_diem INT DEFAULT 0,
    thanh_tien INT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lich_hen_id) REFERENCES LICH_HEN(id),
    FOREIGN KEY (voucher_id) REFERENCES VOUCHER(id)
);

-- ===============================
-- 13. THANHTOAN
-- ===============================
CREATE TABLE THANHTOAN (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hoa_don_id INT UNIQUE,
    so_tien INT,
    phuong_thuc ENUM('CASH','MOMO','VNPAY','BANK'),
    trang_thai ENUM('PENDING','SUCCESS','FAILED'),
    paid_at DATETIME,
    FOREIGN KEY (hoa_don_id) REFERENCES HOADON(id)
);

-- ===============================
-- 14. DANHGIA
-- ===============================
CREATE TABLE DANHGIA (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lich_hen_id INT UNIQUE,
    khach_hang_id INT,
    so_sao INT CHECK (so_sao BETWEEN 1 AND 5),
    noi_dung TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lich_hen_id) REFERENCES LICH_HEN(id),
    FOREIGN KEY (khach_hang_id) REFERENCES KHACHHANG(id)
);

-- ===============================
-- 15. DIEM_THUONG_LOG
-- ===============================
CREATE TABLE DIEM_THUONG_LOG (
    id INT AUTO_INCREMENT PRIMARY KEY,
    khach_hang_id INT,
    hoa_don_id INT NULL,
    loai ENUM('CONG','TRU'),
    so_diem INT,
    mo_ta VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (khach_hang_id) REFERENCES KHACHHANG(id),
    FOREIGN KEY (hoa_don_id) REFERENCES HOADON(id)
);

-- ===============================
-- THÊM DỮ LIỆU CHO BẢNG CHINHANH_DICHVU
-- ===============================

-- Thêm tất cả dịch vụ cho chi nhánh 1 (Cầu Giấy)
INSERT IGNORE INTO CHINHANH_DICHVU (chi_nhanh_id, dich_vu_id)
SELECT 1, id FROM DICHVU WHERE trang_thai = 'ACTIVE';

-- Thêm tất cả dịch vụ cho chi nhánh 2 (Hà Đông)
INSERT IGNORE INTO CHINHANH_DICHVU (chi_nhanh_id, dich_vu_id)
SELECT 2, id FROM DICHVU WHERE trang_thai = 'ACTIVE';



-- ===============================
-- INSERT DỮ LIỆU MẪU
-- ===============================

-- Thêm vai trò
INSERT INTO VAITRO (role_name) VALUES
('ADMIN'),
('NHAN_VIEN'),
('KHACH_HANG');

-- Thêm tài khoản với mật khẩu PLAIN TEXT (không mã hóa)
INSERT INTO TAIKHOAN (email, password_hash, role_id, status) VALUES
-- Admin
('admin@hanoibeauty.vn', '123456', 1, 'ACTIVE'),

-- Nhân viên (12 người) - mật khẩu đều là '123456'
('lan@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('trang@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('phuong@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('nhung@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('huong@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('linh@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('thao@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('yen@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('mai@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('anh@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('hoa@hanoibeauty.vn', '123456', 2, 'ACTIVE'),
('ha@hanoibeauty.vn', '123456', 2, 'ACTIVE'),

-- Khách hàng mẫu
('khach1@gmail.com', '123456', 3, 'ACTIVE'),
('khach2@gmail.com', '123456', 3, 'ACTIVE');

-- Thêm chi nhánh
INSERT INTO CHINHANH (ten_chi_nhanh, dia_chi, sdt, trang_thai) VALUES
('Hà Nội Beauty Spa - Cầu Giấy', 'Số 25 Trần Thái Tông, Cầu Giấy, Hà Nội', '0988888001', 'ACTIVE'),
('Hà Nội Beauty Spa - Hà Đông', 'Số 120 Trần Phú, Hà Đông, Hà Nội', '0988888002', 'ACTIVE');

-- Thêm nhân viên
INSERT INTO NHANVIEN (account_id, chi_nhanh_id, ho_ten, sdt, trang_thai) VALUES
-- CẦU GIẤY
(2, 1, 'Nguyễn Thị Lan', '0977000001', 'ACTIVE'),
(3, 1, 'Trần Thu Trang', '0977000002', 'ACTIVE'),
(4, 1, 'Phạm Minh Phương', '0977000003', 'ACTIVE'),
(5, 1, 'Lê Hồng Nhung', '0977000004', 'ACTIVE'),
(6, 1, 'Đỗ Mai Anh', '0977000005', 'ACTIVE'),
(7, 1, 'Vũ Thanh Hương', '0977000006', 'ACTIVE'),
-- HÀ ĐÔNG
(8, 2, 'Nguyễn Thảo Vy', '0977000007', 'ACTIVE'),
(9, 2, 'Bùi Thanh Hoa', '0977000008', 'ACTIVE'),
(10, 2, 'Ngô Khánh Linh', '0977000009', 'ACTIVE'),
(11, 2, 'Phan Thị Yến', '0977000010', 'ACTIVE'),
(12, 2, 'Trịnh Thu Hà', '0977000011', 'ACTIVE'),
(13, 2, 'Hoàng Minh Anh', '0977000012', 'ACTIVE');

-- Thêm danh mục
INSERT INTO DANHMUC (ten_danh_muc, trang_thai) VALUES
('DA_MAT', 'ACTIVE'),
('MASSAGE', 'ACTIVE'),
('NAIL', 'ACTIVE'),
('TRIET_LONG', 'ACTIVE'),
('BODY', 'ACTIVE');

-- Thêm dịch vụ
-- DA_MAT
INSERT INTO DICHVU (danh_muc_id, ten_dich_vu, gia, thoi_gian, mo_ta) VALUES
(1,'Chăm sóc da cơ bản',300000,60,'Làm sạch da cơ bản'),
(1,'Trị mụn',450000,75,'Điều trị mụn'),
(1,'Dưỡng trắng',500000,70,'Dưỡng trắng da'),
(1,'Trẻ hóa da',600000,80,'Trẻ hóa làn da'),
(1,'Peel da',400000,60,'Peel da chuyên sâu'),
(1,'Thải độc da',350000,60,'Thải độc da mặt'),
(1,'Facial thư giãn',320000,60,'Facial thư giãn');

-- MASSAGE
INSERT INTO DICHVU (danh_muc_id, ten_dich_vu, gia, thoi_gian, mo_ta) VALUES
(2,'Massage body',400000,60,'Massage toàn thân'),
(2,'Massage cổ vai gáy',300000,45,'Giảm đau cổ vai gáy'),
(2,'Massage đá nóng',450000,70,'Massage bằng đá nóng'),
(2,'Massage Thái',500000,90,'Massage kiểu Thái'),
(2,'Massage bầu',550000,60,'Massage cho mẹ bầu'),
(2,'Massage chân',250000,40,'Foot massage');

-- NAIL
INSERT INTO DICHVU (danh_muc_id, ten_dich_vu, gia, thoi_gian, mo_ta) VALUES
(3,'Cắt da – sơn móng',150000,45,'Cắt da và sơn móng'),
(3,'Sơn gel',200000,60,'Sơn gel móng'),
(3,'Đắp bột / đắp gel',300000,90,'Đắp bột hoặc đắp gel móng'),
(3,'Vẽ nail nghệ thuật',350000,90,'Thiết kế nail nghệ thuật'),
(3,'Chăm sóc móng',180000,60,'Chăm sóc móng cơ bản');

-- TRIET_LONG
INSERT INTO DICHVU (danh_muc_id, ten_dich_vu, gia, thoi_gian, mo_ta) VALUES
(4,'Triệt nách',250000,30,'Triệt lông vùng nách'),
(4,'Triệt tay chân',500000,60,'Triệt lông tay và chân'),
(4,'Triệt bikini',600000,60,'Triệt lông vùng bikini'),
(4,'Triệt toàn thân',1500000,120,'Triệt lông toàn thân');

-- BODY
INSERT INTO DICHVU (danh_muc_id, ten_dich_vu, gia, thoi_gian, mo_ta) VALUES
(5,'Tắm trắng',700000,90,'Liệu trình tắm trắng'),
(5,'Ủ dưỡng body',500000,60,'Ủ dưỡng toàn thân'),
(5,'Tẩy tế bào chết',400000,60,'Tẩy tế bào chết body'),
(5,'Dưỡng da body',450000,70,'Dưỡng da toàn thân');

-- Thêm nhân viên - dịch vụ
INSERT INTO NHANVIEN_DICHVU (nhan_vien_id, dich_vu_id) VALUES
-- CẦU GIẤY
(1,1),(1,2),(1,3),
(2,4),(2,5),
(3,6),(3,7),
(4,8),(4,9),
(5,10),(5,11),
(6,1),(6,4),
-- HÀ ĐÔNG
(7,14),(7,15),
(8,16),(8,17),
(9,18),(9,19),
(10,20),(10,21),
(11,22),(11,23),
(12,24),(12,25),(12,26);

-- Thêm khách hàng
INSERT INTO KHACHHANG (account_id, ho_ten, sdt, diem_thuong) VALUES
(14, 'Đỗ Thu Hà', '0966000001', 120),
(15, 'Vũ Thanh Huyền', '0966000002', 80);

-- Thêm khách hàng không có tài khoản (cho mục đích test)
INSERT INTO KHACHHANG (ho_ten, sdt, diem_thuong) VALUES
('Nguyễn Mai Linh', '0966000003', 30),
('Phạm Thị Ngọc', '0966000004', 0),
('Trần Hương Giang', '0966000005', 200),
('Lê Hoài An', '0966000006', 50),
('Bùi Thảo My', '0966000007', 10),
('Ngô Quỳnh Chi', '0966000008', 60);

-- Thêm voucher
INSERT INTO VOUCHER (ma_voucher, ten_voucher, loai_giam, gia_tri, ngay_bat_dau, ngay_ket_thuc, so_luong) VALUES
('HN20', 'Giảm 20% khai trương Hà Nội', 'PERCENT', 20, '2026-01-01', '2026-12-31', 200),
('HN50K', 'Giảm 50K cho khách mới', 'FIXED', 50000, '2026-01-01', '2026-12-31', 300);

-- Thêm lịch hẹn
INSERT INTO LICH_HEN (khach_hang_id, nhan_vien_id, chi_nhanh_id, dich_vu_id, ngay, trang_thai) VALUES
(1, 1, 1, 1, '2026-03-05 10:00:00', 'CONFIRMED'),
(2, 2, 1, 4, '2026-03-06 14:00:00', 'CONFIRMED');
--
-- ===============================

# Chạy lệnh
USE booking_system;
ALTER TABLE TAIKHOAN ADD COLUMN provider VARCHAR(20) DEFAULT 'LOCAL';
ALTER TABLE TAIKHOAN ADD COLUMN provider_id VARCHAR(255) NULL;
ALTER TABLE TAIKHOAN ADD COLUMN avatar_url TEXT NULL;

USE booking_system;

-- 1. Thêm cột giờ cho LICH_HEN
ALTER TABLE LICH_HEN 
ADD COLUMN gio_bat_dau VARCHAR(10) NULL,
ADD COLUMN gio_ket_thuc VARCHAR(10) NULL;

-- 2. Thêm điểm thưởng cho NHANVIEN
ALTER TABLE NHANVIEN 
ADD COLUMN diem_thuong INT DEFAULT 0;

-- 3. Thêm trạng thái cho HOADON
ALTER TABLE HOADON 
ADD COLUMN trang_thai VARCHAR(20) DEFAULT 'PENDING';

-- 4. Mở rộng enum LICH_HEN (thêm IN_PROGRESS)
ALTER TABLE LICH_HEN 
MODIFY COLUMN trang_thai ENUM('PENDING','CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED') 
DEFAULT 'PENDING';



USE booking_system;

SELECT n.id, d.id FROM NHANVIEN n, DICHVU d WHERE n.trang_thai = 'ACTIVE' AND d.trang_thai = 'ACTIVE';
ALTER TABLE THANHTOAN MODIFY trang_thai ENUM('PENDING','SUCCESS','FAILED','REFUNDED');
-- Thêm cột momo_order_id cho bảng thanhtoan
ALTER TABLE THANHTOAN ADD COLUMN momo_order_id VARCHAR(100) NULL;
ALTER TABLE THANHTOAN ADD COLUMN momo_trans_id VARCHAR(100) NULL;
ALTER TABLE THANHTOAN ADD COLUMN momo_result_code VARCHAR(10) NULL;

-- ============================================
-- THÊM DỮ LIỆU PHONG PHÚ HƠN
-- ============================================

-- 1. THÊM NHIỀU KHÁCH HÀNG HƠN (10 khách có tài khoản + 5 khách không tài khoản)
INSERT INTO TAIKHOAN (email, password_hash, role_id, status) VALUES
('nguyenthuy@gmail.com', '123456', 3, 'ACTIVE'),
('tranhoai@gmail.com', '123456', 3, 'ACTIVE'),
('lelan@gmail.com', '123456', 3, 'ACTIVE'),
('phamminh@gmail.com', '123456', 3, 'ACTIVE'),
('dothao@gmail.com', '123456', 3, 'ACTIVE'),
('vulinh@gmail.com', '123456', 3, 'ACTIVE'),
('hoangngoc@gmail.com', '123456', 3, 'ACTIVE'),
('nguyenhuyen@gmail.com', '123456', 3, 'ACTIVE'),
('tranngan@gmail.com', '123456', 3, 'ACTIVE'),
('lethanh@gmail.com', '123456', 3, 'ACTIVE');

-- 1. THÊM NHIỀU KHÁCH HÀNG HƠN (Dùng INSERT IGNORE để tránh lỗi trùng)
INSERT IGNORE INTO KHACHHANG (account_id, ho_ten, sdt, diem_thuong) VALUES
(16, 'Nguyễn Thùy Linh', '0966000010', 45),
(17, 'Trần Hoài An', '0966000011', 120),
(18, 'Lê Lan Hương', '0966000012', 30),
(19, 'Phạm Minh Thư', '0966000013', 200),
(20, 'Đỗ Thảo Vy', '0966000014', 55),
(21, 'Vũ Linh Chi', '0966000015', 0),
(22, 'Hoàng Ngọc Ánh', '0966000016', 80),
(23, 'Nguyễn Huyền Trang', '0966000017', 15),
(24, 'Trần Ngân Hà', '0966000018', 95),
(25, 'Lê Thanh Tâm', '0966000019', 40);

-- 2. THÊM LỊCH HẸN QUÁ KHỨ (ĐÃ HOÀN THÀNH)
INSERT IGNORE INTO LICH_HEN (khach_hang_id, nhan_vien_id, chi_nhanh_id, dich_vu_id, ngay, trang_thai, gio_bat_dau, gio_ket_thuc) VALUES
-- Tháng 2/2026 (dùng khach_hang_id = 1,2,3,4,5,6,7,8)
(1, 2, 1, 3, '2026-02-10 09:00:00', 'COMPLETED', '09:00', '10:00'),
(2, 3, 1, 5, '2026-02-12 14:00:00', 'COMPLETED', '14:00', '15:15'),
(3, 6, 1, 1, '2026-02-15 10:30:00', 'COMPLETED', '10:30', '11:30'),
(4, 8, 2, 8, '2026-02-18 13:00:00', 'COMPLETED', '13:00', '14:00'),
(5, 9, 2, 10, '2026-02-20 15:00:00', 'COMPLETED', '15:00', '16:00'),
(6, 1, 1, 2, '2026-02-22 08:30:00', 'COMPLETED', '08:30', '09:45'),
(7, 4, 1, 4, '2026-02-25 16:00:00', 'COMPLETED', '16:00', '17:20'),
(8, 11, 2, 12, '2026-02-28 11:00:00', 'COMPLETED', '11:00', '12:30'),

-- Tháng 3/2026 (dùng khach_hang_id = 1,2,3,4,5,6,7,8,9,10,14,15)
(9, 2, 1, 1, '2026-03-01 09:00:00', 'COMPLETED', '09:00', '10:00'),
(10, 3, 1, 3, '2026-03-02 14:00:00', 'COMPLETED', '14:00', '15:00'),
(1, 5, 1, 6, '2026-03-05 10:00:00', 'COMPLETED', '10:00', '11:00'),
(2, 7, 2, 14, '2026-03-08 13:30:00', 'COMPLETED', '13:30', '14:30'),
(3, 10, 2, 16, '2026-03-10 09:00:00', 'COMPLETED', '09:00', '10:00'),
(4, 12, 2, 18, '2026-03-12 15:30:00', 'COMPLETED', '15:30', '17:00'),
(5, 1, 1, 4, '2026-03-15 11:00:00', 'COMPLETED', '11:00', '12:20'),
(6, 2, 1, 2, '2026-03-18 08:00:00', 'COMPLETED', '08:00', '09:15'),
(7, 3, 1, 5, '2026-03-20 16:30:00', 'COMPLETED', '16:30', '17:45'),
(8, 8, 2, 9, '2026-03-22 10:00:00', 'COMPLETED', '10:00', '10:45'),
(9, 9, 2, 11, '2026-03-25 14:00:00', 'COMPLETED', '14:00', '15:30'),
(10, 6, 1, 7, '2026-03-28 09:30:00', 'COMPLETED', '09:30', '10:30'),

-- Tháng 4/2026 (sắp tới - dùng khach_hang_id = 1,2,3,4,5,6,7,8,9,10,14,15)
(14, 4, 1, 8, '2026-04-05 10:00:00', 'CONFIRMED', '10:00', '11:00'),
(15, 5, 1, 9, '2026-04-07 14:00:00', 'CONFIRMED', '14:00', '14:45'),
(1, 7, 2, 15, '2026-04-10 09:00:00', 'PENDING', '09:00', '10:00'),
(2, 10, 2, 17, '2026-04-12 13:00:00', 'PENDING', '13:00', '14:30'),
(3, 11, 2, 19, '2026-04-15 15:00:00', 'PENDING', '15:00', '15:30'),
(4, 12, 2, 20, '2026-04-18 11:00:00', 'PENDING', '11:00', '12:00'),
(5, 1, 1, 1, '2026-04-20 08:30:00', 'PENDING', '08:30', '09:30'),
(6, 2, 1, 3, '2026-04-22 14:00:00', 'PENDING', '14:00', '15:00'),
(7, 3, 1, 4, '2026-04-25 09:00:00', 'PENDING', '09:00', '10:20'),
(8, 4, 1, 6, '2026-04-28 14:30:00', 'PENDING', '14:30', '15:30'),
-- Thêm lịch cho khách hàng 14,15
(14, 1, 1, 2, '2026-04-23 10:00:00', 'CONFIRMED', '10:00', '11:00'),
(15, 2, 1, 5, '2026-04-24 15:00:00', 'CONFIRMED', '15:00', '16:15');

-- 3. THÊM HÓA ĐƠN VÀ THANH TOÁN CHO CÁC LỊCH ĐÃ HOÀN THÀNH
-- Chạy script sau khi có lịch hẹn

-- Lấy danh sách lịch đã COMPLETED và tạo hóa đơn
INSERT INTO HOADON (lich_hen_id, tong_tien, giam_gia, diem_su_dung, thanh_tien, trang_thai)
SELECT 
    lh.id,
    dv.gia,
    0,
    0,
    dv.gia,
    'PAID'
FROM LICH_HEN lh
JOIN DICHVU dv ON lh.dich_vu_id = dv.id
WHERE lh.trang_thai = 'COMPLETED'
AND NOT EXISTS (SELECT 1 FROM HOADON WHERE lich_hen_id = lh.id);

-- Thêm thanh toán cho hóa đơn
INSERT INTO THANHTOAN (hoa_don_id, so_tien, phuong_thuc, trang_thai, paid_at)
SELECT 
    hd.id,
    hd.thanh_tien,
    'CASH',
    'SUCCESS',
    lh.ngay
FROM HOADON hd
JOIN LICH_HEN lh ON hd.lich_hen_id = lh.id
WHERE NOT EXISTS (SELECT 1 FROM THANHTOAN WHERE hoa_don_id = hd.id);

-- 4. THÊM ĐÁNH GIÁ CHO LỊCH ĐÃ HOÀN THÀNH
INSERT IGNORE INTO DANHGIA (lich_hen_id, khach_hang_id, so_sao, noi_dung, created_at)
SELECT 
    lh.id,
    lh.khach_hang_id,
    FLOOR(3 + RAND() * 3) as so_sao,  -- Random từ 3-5 sao
    CASE 
        WHEN RAND() < 0.3 THEN 'Dịch vụ tuyệt vời, nhân viên thân thiện!'
        WHEN RAND() < 0.6 THEN 'Rất hài lòng, sẽ quay lại!'
        ELSE 'Chất lượng tốt, không gian thoải mái'
    END as noi_dung,
    DATE_ADD(lh.ngay, INTERVAL 1 DAY) as created_at
FROM LICH_HEN lh
WHERE lh.trang_thai = 'COMPLETED'
AND lh.id BETWEEN 64 AND 83  -- Chỉ lấy các lịch COMPLETED bạn vừa show
AND NOT EXISTS (SELECT 1 FROM DANHGIA WHERE lich_hen_id = lh.id);

-- 5. THÊM LỊCH SỬ ĐIỂM THƯỞNG
INSERT INTO DIEM_THUONG_LOG (khach_hang_id, hoa_don_id, loai, so_diem, mo_ta)
SELECT 
    lh.khach_hang_id,
    hd.id,
    'CONG',
    FLOOR(dv.gia / 10000) * 10,
    CONCAT('Tích điểm từ dịch vụ ', dv.ten_dich_vu)
FROM LICH_HEN lh
JOIN DICHVU dv ON lh.dich_vu_id = dv.id
JOIN HOADON hd ON hd.lich_hen_id = lh.id
WHERE lh.trang_thai = 'COMPLETED'
AND NOT EXISTS (SELECT 1 FROM DIEM_THUONG_LOG WHERE hoa_don_id = hd.id);

-- 7. THÊM VOUCHER NHIỀU HƠN
INSERT INTO VOUCHER (ma_voucher, ten_voucher, loai_giam, gia_tri, giam_toi_da, don_hang_toi_thieu, so_luong, da_su_dung, ngay_bat_dau, ngay_ket_thuc) VALUES
('WELCOME10', 'Giảm 10% cho khách mới', 'PERCENT', 10, 50000, 100000, 100, 0, '2026-01-01', '2026-12-31'),
('SUMMER20', 'Giảm 20% mùa hè', 'PERCENT', 20, 100000, 200000, 50, 0, '2026-06-01', '2026-08-31'),
('BEAUTY100', 'Giảm 100K cho đơn từ 300K', 'FIXED', 100000, NULL, 300000, 30, 0, '2026-01-01', '2026-12-31'),
('LOYALTY50', 'Giảm 50K cho khách thân thiết', 'FIXED', 50000, NULL, 200000, 200, 0, '2026-01-01', '2026-12-31');

-- 8. ÁP DỤNG VOUCHER CHO DỊCH VỤ CỤ THỂ
INSERT INTO VOUCHER_DICHVU (voucher_id, dich_vu_id) VALUES
(3, 1), (3, 2), (3, 3),  -- BEAUTY100 cho dịch vụ da mặt
(4, 8), (4, 9), (4, 10), (4, 11); -- LOYALTY50 cho massage

-- Thêm cột group_id vào bảng LICH_HEN
ALTER TABLE LICH_HEN 
ADD COLUMN group_id VARCHAR(50) NULL,
ADD INDEX idx_group_id (group_id);

ALTER TABLE danhgia ADD COLUMN hinh_anh TEXT NULL;

-- Cập nhật mô tả cho dịch vụ DA_MAT
UPDATE DICHVU SET mo_ta = '✨ Liệu trình chăm sóc da mặt chuyên sâu với công nghệ hiện đại, giúp làm sạch sâu, se khít lỗ chân lông, cấp ẩm và tái tạo làn da tươi trẻ. Phù hợp với mọi loại da, đặc biệt da khô và lão hóa.' WHERE id = 1;
UPDATE DICHVU SET mo_ta = '🔬 Điều trị mụn chuyên nghiệp với công nghệ ánh sáng xanh, kết hợp tinh chất đặc trị, giúp loại bỏ mụn viêm, mụn ẩn, ngăn ngừa mụn tái phát, làm dịu da và mờ thâm.' WHERE id = 2;
UPDATE DICHVU SET mo_ta = '🌟 Dưỡng trắng da toàn thân bằng tinh chất Vitamin C và Glutathione thế hệ mới, giúp da sáng bật tông, đều màu, mờ nám và tàn nhang sau 1 liệu trình.' WHERE id = 3;
UPDATE DICHVU SET mo_ta = '💎 Trẻ hóa da bằng công nghệ RF và sóng siêu âm, kích thích sản sinh collagen, làm đầy nếp nhăn, nâng cơ vùng mặt, cho làn da căng bóng, săn chắc.' WHERE id = 4;
UPDATE DICHVU SET mo_ta = '🍃 Peel da chuyên sâu với acid AHA/BHA nồng độ cao, loại bỏ tế bào chết, thông thoáng lỗ chân lông, cải thiện sẹo rỗ và thâm mụn.' WHERE id = 5;
UPDATE DICHVU SET mo_ta = '🌿 Thải độc da mặt bằng mặt nạ đất sét kết hợp oxy cao áp, loại bỏ bụi bẩn, bã nhờn, giảm viêm, giúp da thông thoáng và hấp thụ dưỡng chất tốt hơn.' WHERE id = 6;
UPDATE DICHVU SET mo_ta = '🌸 Facial thư giãn với các bước massage nhẹ nhàng, đắp mặt nạ dưỡng ẩm và tinh dầu thơm, giúp giảm căng thẳng, phục hồi năng lượng cho làn da.' WHERE id = 7;

-- Cập nhật mô tả cho massage
UPDATE DICHVU SET mo_ta = '💆‍♀️ Massage toàn thân với tinh dầu thiên nhiên, kỹ thuật Thụy Điển giúp thư giãn cơ bắp, giảm đau nhức, lưu thông khí huyết, mang lại cảm giác sảng khoái.' WHERE id = 8;
UPDATE DICHVU SET mo_ta = '🦷 Massage cổ vai gáy kết hợp bấm huyệt, giảm đau mỏi do ngồi nhiều, stress, phù hợp với dân văn phòng.' WHERE id = 9;
UPDATE DICHVU SET mo_ta = '🔥 Massage đá nóng với đá bazan núi lửa, giữ nhiệt lâu, làm giãn cơ sâu, giảm đau thần kinh tọa, đau lưng hiệu quả.' WHERE id = 10;
UPDATE DICHVU SET mo_ta = '🇹🇭 Massage Thái cổ truyền với các động tác kéo giãn, ấn huyệt dọc theo meridian, giúp dẻo dai, linh hoạt và giảm căng thẳng tối đa.' WHERE id = 11;
UPDATE DICHVU SET mo_ta = '🤰 Massage bầu chuyên biệt, an toàn cho mẹ bầu 3 tháng giữa và cuối, giảm phù nề, đau lưng, chuột rút, giúp thư giãn tinh thần.' WHERE id = 12;
UPDATE DICHVU SET mo_ta = '🦶 Massage chân phản xạ học, kích thích các huyệt đạo tương ứng với nội tạng, giúp cải thiện tuần hoàn và giảm mệt mỏi.' WHERE id = 13;

-- Cập nhật mô tả cho nail
UPDATE DICHVU SET mo_ta = '💅 Cắt da thừa, làm sạch và sơn móng tay/móng chân với bộ sưu tập màu sắc đa dạng, bền đẹp.' WHERE id = 14;
UPDATE DICHVU SET mo_ta = '✨ Sơn gel bán vĩnh viễn, giữ màu lên đến 3 tuần, không bong tróc, bóng đẹp như thủy tinh.' WHERE id = 15;
UPDATE DICHVU SET mo_ta = '💪 Đắp bột hoặc đắp gel tạo form móng, thích hợp cho móng yếu, móng ngắn, dễ dàng tạo kiểu.' WHERE id = 16;
UPDATE DICHVU SET mo_ta = '🎨 Vẽ nail nghệ thuật theo yêu cầu, hoa văn tinh xảo, đính đá, tạo điểm nhấn cá tính.' WHERE id = 17;
UPDATE DICHVU SET mo_ta = '🧴 Chăm sóc móng chuyên sâu, dưỡng dầu, cắt da, làm sạch vùng quanh móng, tái tạo biểu bì.' WHERE id = 18;

-- Cập nhật mô tả cho triệt lông
UPDATE DICHVU SET mo_ta = '⚡ Triệt lông nách bằng công nghệ ánh sáng xung IPL, vĩnh viễn, an toàn, không đau.' WHERE id = 19;
UPDATE DICHVU SET mo_ta = '🦵 Triệt lông tay và chân toàn bộ, da mịn màng không còn lông, tự tin diện váy ngắn.' WHERE id = 20;
UPDATE DICHVU SET mo_ta = '👙 Triệt lông vùng bikini, kể cả đường viền tùy chọn, an toàn cho vùng da nhạy cảm.' WHERE id = 21;
UPDATE DICHVU SET mo_ta = '🌟 Triệt lông toàn thân combo tiết kiệm, gói 6 liệu trình, hiệu quả lên đến 95%.' WHERE id = 22;

-- Cập nhật mô tả cho body
UPDATE DICHVU SET mo_ta = '🧴 Tắm trắng toàn thân bằng tinh chất thiên nhiên (sữa tươi, nghệ, collagen), an toàn, không bắt nắng, da sáng rõ sau 1 liệu trình.' WHERE id = 23;
UPDATE DICHVU SET mo_ta = '🌿 Ủ dưỡng body với bơ ca cao và vitamin E, cấp ẩm sâu, làm mềm da, giảm khô ráp.' WHERE id = 24;
UPDATE DICHVU SET mo_ta = '🧂 Tẩy tế bào chết body bằng muối biển và tinh dầu tràm, loại bỏ da chết, giúp da sáng mịn tức thì.' WHERE id = 25;
UPDATE DICHVU SET mo_ta = '💧 Dưỡng da body với kem dưỡng chuyên sâu, massage nhẹ nhàng, phục hồi da khô, nứt nẻ, mềm mại.' WHERE id = 26;

use booking_system;
ALTER TABLE DICHVU ADD COLUMN hinh_anh VARCHAR(255) NULL;
-- 2. Cập nhật ảnh cho từng dịch vụ 
-- =====================================================
-- DA_MAT (ID 1-7) - Ảnh skincare, mặt nạ, chăm sóc da
-- =====================================================
UPDATE DICHVU SET hinh_anh = 'https://plus.unsplash.com/premium_photo-1682096423780-41ca1b04af68?w=500&h=400&fit=crop' WHERE id = 1;  
-- Chăm sóc da cơ bản (ảnh apply cream)

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1552693673-1bf958298935?w=500&h=400&fit=crop' WHERE id = 2;  
-- Trị mụn (ảnh skincare điều trị)

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1728727242233-0924178c1fb1?w=500&h=400&fit=crop' WHERE id = 3;  
-- Dưỡng trắng da (ảnh dưỡng da)

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1647004692483-c5d942fe1137?w=500&h=400&fit=crop' WHERE id = 4;  
-- Trẻ hóa da (ảnh trẻ hóa)

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=500&h=400&fit=crop' WHERE id = 5;  
-- Peel da (ảnh peel da chuyên sâu)

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1713085085470-fba013d67e65?w=500&h=400&fit=crop' WHERE id = 6;  
-- Thải độc da (ảnh thải độc)

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1683408640631-2c99fff964d7?w=500&h=400&fit=crop' WHERE id = 7;  
-- Facial thư giãn (ảnh thư giãn)

-- =====================================================
-- MASSAGE (ID 8-13) - Ảnh massage body, thư giãn
-- =====================================================
UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=500&h=400&fit=crop' WHERE id = 8;   
-- Massage body (ảnh massage lưng)

UPDATE DICHVU SET hinh_anh = 'https://plus.unsplash.com/premium_photo-1661407350987-9e9319ac11e6?w=500&h=400&fit=crop' WHERE id = 9;   
-- Massage cổ vai gáy

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=500&h=400&fit=crop' WHERE id = 10;  
-- Massage đá nóng

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=500&h=400&fit=crop' WHERE id = 11;  
-- Massage Thái

UPDATE DICHVU SET hinh_anh = 'https://media.istockphoto.com/id/1179368124/fr/photo/les-mains-therapiist-massant-sur-le-ventre-de-la-femme-enceinte-pour-traiter-et-d%C3%A9tendre-le.webp?a=1&b=1&s=612x612&w=0&k=20&c=l_4mmYy6mywVziSGpNY3-Ym7c25_MOeby-gzRD2PESU=' WHERE id = 12;  
-- Massage bầu

UPDATE DICHVU SET hinh_anh = 'https://plus.unsplash.com/premium_photo-1661434642905-27ad958bab4a?w=500&h=400&fit=crop' WHERE id = 13;  
-- Massage chân

-- =====================================================
-- NAIL (ID 14-18) - Ảnh nail, sơn móng
-- =====================================================
UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1690749138086-7422f71dc159?w=500&h=400&fit=crop' WHERE id = 14;  
-- Cắt da – sơn móng

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=500&h=400&fit=crop' WHERE id = 15;  
-- Sơn gel

UPDATE DICHVU SET hinh_anh = 'https://media.istockphoto.com/id/610674636/fr/photo/femme-appliquant-avec-un-masque-de-boue-dargile-brosse-sur-son-visage.webp?a=1&b=1&s=612x612&w=0&k=20&c=M-W6STnZCA_rP3NmA2GBvqgMzCy0i2J2DHoHdp-6vN0=' WHERE id = 16;  
-- Đắp bột / đắp gel

UPDATE DICHVU SET hinh_anh = 'https://plus.unsplash.com/premium_photo-1677434519189-c37c1bb6b848?w=500&h=400&fit=crop' WHERE id = 17;  
-- Vẽ nail nghệ thuật

UPDATE DICHVU SET hinh_anh = 'https://plus.unsplash.com/premium_photo-1661290231745-15f1ed6fea88?w=500&h=400&fit=crop' WHERE id = 18;  
-- Chăm sóc móng

-- =====================================================
-- TRIET_LONG (ID 19-22) - Ảnh triệt lông
-- =====================================================
UPDATE DICHVU SET hinh_anh = 'https://plus.unsplash.com/premium_photo-1661727003623-764bea3b24a4?w=500&h=400&fit=crop' WHERE id = 19;  
-- Triệt nách

UPDATE DICHVU SET hinh_anh = 'https://plus.unsplash.com/premium_photo-1661431392914-e3fc8ff0e51a?w=500&h=400&fit=crop' WHERE id = 20;  
-- Triệt tay chân

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1720424643392-4b63bd63d271?w=500&h=400&fit=crop' WHERE id = 21;  
-- Triệt bikini

UPDATE DICHVU SET hinh_anh = 'https://images.unsplash.com/photo-1700760933941-3a06a28fbf47?w=500&h=400&fit=crop' WHERE id = 22;  
-- Triệt toàn thân

-- =====================================================
-- BODY (ID 23-26) - Ảnh tắm trắng, dưỡng body
-- =====================================================
UPDATE DICHVU SET hinh_anh = 'https://media.istockphoto.com/id/1150195883/fr/photo/femme-d%C3%A9tendant-dans-le-salon-de-spa.webp?a=1&b=1&s=612x612&w=0&k=20&c=P7h-v2ryLNTfixsW1glQQWo8SmRD9ms9Iattg8I38AI=' WHERE id = 23;  
-- Tắm trắng (ảnh spa thư giãn)

UPDATE DICHVU SET hinh_anh = 'https://media.istockphoto.com/id/1404011461/fr/photo/belle-jeune-femme-asiatique-se-relaxant-sur-un-lit-blanc-se-sentant-heureuse-jeune-femme-a.webp?a=1&b=1&s=612x612&w=0&k=20&c=BRCt3aPeth1awa8iyXbJKMtV0tCIds6UwyR3dRZ34wA=' WHERE id = 24;  
-- Ủ dưỡng body

UPDATE DICHVU SET hinh_anh = 'https://media.istockphoto.com/id/807592118/fr/photo/femme-obtenir-un-soin-gommage-au-sel-de-beaut%C3%A9-au-spa-sant%C3%A9.webp?a=1&b=1&s=612x612&w=0&k=20&c=ZKsvqy6AQPFt3KytCB4Gx4pfWNL6i1PdzoW33NYeXVY=' WHERE id = 25;  
-- Tẩy tế bào chết body

UPDATE DICHVU SET hinh_anh = 'https://media.istockphoto.com/id/1817122723/fr/photo/belle-jeune-femme-asiatique-appliquant-une-cr%C3%A8me-pour-le-corps-sur-l%C3%A9paule-dans-la-salle-de.webp?a=1&b=1&s=612x612&w=0&k=20&c=9VJXO7mnAmR4kT6QKxaHWiT06WcLCIPO9XyQOD5ta3I=' WHERE id = 26;  
-- Dưỡng da body