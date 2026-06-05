-- =================================================================
-- QUẢN LÝ ĐIỀU HÀNH BẾN XE MIỀN ĐÔNG 
-- =================================================================
CREATE DATABASE QLDieuHanhBenXeMienDong;
GO
USE QLDieuHanhBenXeMienDong;
GO

-- 1. TẠO BẢNG (có NOT NULL, DEFAULT, CHECK trực tiếp) -------------
CREATE TABLE NhaXe (
    MaNhaXe INT IDENTITY PRIMARY KEY,
    TenNhaXe NVARCHAR(100) NOT NULL,
    SDT VARCHAR(15) NOT NULL,
    CongNo DECIMAL(18,0) DEFAULT 0 NOT NULL CHECK (CongNo >= 0)
);

CREATE TABLE Xe (
    BienSo VARCHAR(15) PRIMARY KEY,
    MaNhaXe INT NOT NULL,
    LoaiXe NVARCHAR(50) NOT NULL CHECK (LoaiXe IN (N'Giường nằm', N'Ghế ngồi', N'Limousine')),
    SoGhe INT NOT NULL CHECK (SoGhe > 0),
    HanDangKiem DATE NOT NULL,
    TrangThai NVARCHAR(30) DEFAULT N'Sẵn sàng' NOT NULL CHECK (TrangThai IN (N'Sẵn sàng', N'Bảo trì', N'Đang chạy'))
);

CREATE TABLE BaiDo (
    MaBai INT IDENTITY PRIMARY KEY,
    TenBai NVARCHAR(30) NOT NULL,
    SucChua INT NOT NULL CHECK (SucChua > 0),
    SoXeHienTai INT DEFAULT 0 NOT NULL CHECK (SoXeHienTai >= 0)
);

CREATE TABLE NhanVien (
    MaNV INT IDENTITY PRIMARY KEY,
    HoTen NVARCHAR(50) NOT NULL,
    TaiKhoan VARCHAR(50) NOT NULL UNIQUE,
    MatKhau VARCHAR(50) NOT NULL,
    VaiTro NVARCHAR(30) NOT NULL CHECK (VaiTro IN (N'Admin', N'Bảo vệ', N'Điều hành', N'Thu ngân', N'Giám sát'))
);

CREATE TABLE TaiXe (
    MaTX INT IDENTITY PRIMARY KEY,
    MaNhaXe INT NOT NULL,
    HoTen NVARCHAR(50) NOT NULL,
    VaiTro NVARCHAR(20) NOT NULL CHECK (VaiTro IN (N'Tài xế', N'Phụ xe')),
    SDT VARCHAR(15) NOT NULL
);

CREATE TABLE LichTrinh (
    MaLT INT IDENTITY PRIMARY KEY,
    BienSo VARCHAR(15) NOT NULL,
    Tuyen VARCHAR(20) NOT NULL,
    GioVao DATETIME NOT NULL,
    MaBai INT NULL,
    TaiXe INT NOT NULL,
    PhuXe INT NULL,
    TrangThai NVARCHAR(30) DEFAULT N'Chờ' NOT NULL CHECK (TrangThai IN (N'Chờ', N'Đã vào', N'Đang đón', N'Đã xuất'))
);

CREATE TABLE BienBan (
    SoBB INT IDENTITY PRIMARY KEY,
    MaLT INT NOT NULL,
    MaNV INT NOT NULL,
    SoKhachVe INT NOT NULL CHECK (SoKhachVe >= 0),
    SoKhachThuc INT NOT NULL CHECK (SoKhachThuc >= 0),
    GhiChu NVARCHAR(255) NULL,
    NgayGio DATETIME DEFAULT GETDATE() NOT NULL
);

CREATE TABLE PhieuThu (
    MaPT INT IDENTITY PRIMARY KEY,
    MaLT INT NOT NULL,
    MaNhaXe INT NOT NULL,
    SoTien DECIMAL(18,0) DEFAULT 200000 NOT NULL CHECK (SoTien >= 0),
    DaThu BIT DEFAULT 0 NOT NULL,
    NgayThu DATE NULL
);
GO

-- 2. DỮ LIỆU MẪU (≥5 dòng/bảng) -----------------------------------
INSERT INTO NhaXe (TenNhaXe, SDT, CongNo) VALUES
(N'Phương Trang', '02838386852', 15000000),
(N'Thành Bưởi', '02838308989', 0),
(N'Hoàng Long', '02838528520', 5000000),
(N'Mai Linh', '02839292929', 2000000),
(N'Anh Dũng', '02837778888', 8000000);

INSERT INTO Xe (BienSo, MaNhaXe, LoaiXe, SoGhe, HanDangKiem, TrangThai) VALUES
('51B-123.45', 1, N'Giường nằm', 34, '2026-06-01', N'Sẵn sàng'),
('51F-999.99', 2, N'Ghế ngồi', 45, '2025-12-31', N'Sẵn sàng'),
('60B-888.88', 3, N'Limousine', 22, '2026-12-31', N'Sẵn sàng'),
('51C-456.78', 4, N'Giường nằm', 40, '2026-08-15', N'Sẵn sàng'),
('50A-111.22', 5, N'Ghế ngồi', 29, '2025-10-20', N'Bảo trì');

INSERT INTO BaiDo (TenBai, SucChua, SoXeHienTai) VALUES
(N'Bãi A1', 20, 2),
(N'Bãi A2', 15, 1),
(N'Bãi B1', 10, 3),
(N'Cổng Xuất', 5, 0),
(N'Cổng Nhập', 5, 0);

INSERT INTO NhanVien (HoTen, TaiKhoan, MatKhau, VaiTro) VALUES
(N'Quản Trị', 'admin', '123456', N'Admin'),
(N'Lê Bảo Vệ', 'baove', '123', N'Bảo vệ'),
(N'Trần Điều Hành', 'dieuhanh', '123', N'Điều hành'),
(N'Nguyễn Thu Ngân', 'thungan', '123', N'Thu ngân'),
(N'Phạm Giám Sát', 'giamsat', '123', N'Giám sát');

INSERT INTO TaiXe (MaNhaXe, HoTen, VaiTro, SDT) VALUES
(1, N'Nguyễn Văn Hùng', N'Tài xế', '0901234567'),
(1, N'Lê Văn Dũng', N'Phụ xe', '0901234568'),
(2, N'Trần Minh Tâm', N'Tài xế', '0912345678'),
(3, N'Võ Thành Danh', N'Tài xế', '0988777666'),
(4, N'Huỳnh Tấn Phát', N'Phụ xe', '0977555333');

INSERT INTO LichTrinh (BienSo, Tuyen, GioVao, MaBai, TaiXe, PhuXe, TrangThai) VALUES
('51B-123.45', 'SG-DL', '2026-04-21 08:00', 1, 1, 2, N'Đã vào'),
('51F-999.99', 'SG-VT', '2026-04-21 14:00', 2, 3, NULL, N'Chờ'),
('60B-888.88', 'SG-CT', '2026-04-22 07:00', 3, 4, NULL, N'Chờ'),
('51C-456.78', 'SG-NT', '2026-04-21 16:30', 1, 1, 5, N'Đã vào'),
('50A-111.22', 'SG-PT', '2026-04-23 09:00', 2, 3, NULL, N'Đã xuất');

INSERT INTO BienBan (MaLT, MaNV, SoKhachVe, SoKhachThuc, GhiChu) VALUES
(1, 3, 30, 32, N'Thêm 2 trẻ em'),
(4, 3, 25, 25, N'Đủ'),
(5, 2, 15, 18, N'Chênh 3 khách'),
(2, 2, 40, 40, NULL),
(3, 3, 20, 20, N'Hết hạn đăng kiểm');

INSERT INTO PhieuThu (MaLT, MaNhaXe, DaThu, NgayThu) VALUES
(1, 1, 0, NULL),
(4, 4, 1, '2026-04-21'),
(5, 5, 0, NULL),
(2, 2, 0, NULL),
(3, 3, 1, '2026-04-22');
GO

-- =================================================================
-- 15 CÂU TRUY VẤN
-- =================================================================

-- 1. Xem danh sách tất cả nhà xe
SELECT * FROM NhaXe;

-- 2. Xem danh sách xe và nhà xe sở hữu
SELECT x.BienSo, x.LoaiXe, n.TenNhaXe, x.TrangThai
FROM Xe x JOIN NhaXe n ON x.MaNhaXe = n.MaNhaXe;

-- 3. Tìm xe sắp vào bến trong ngày hôm nay
SELECT * FROM LichTrinh 
WHERE CONVERT(DATE, GioVao) = CONVERT(DATE, GETDATE());

-- 4. Xe đã hết hạn đăng kiểm
SELECT BienSo, HanDangKiem FROM Xe WHERE HanDangKiem < GETDATE();

-- 5. Xe đang có mặt trong bến (đã vào hoặc đang đón khách)
SELECT l.MaLT, x.BienSo, l.Tuyen, b.TenBai, l.TrangThai
FROM LichTrinh l
JOIN Xe x ON l.BienSo = x.BienSo
LEFT JOIN BaiDo b ON l.MaBai = b.MaBai
WHERE l.TrangThai IN (N'Đã vào', N'Đang đón');

-- 6. Thống kê số chỗ trống của từng bãi
SELECT TenBai, SucChua, SoXeHienTai, (SucChua - SoXeHienTai) AS SlotTrong
FROM BaiDo;

-- 7. Tổng công nợ hiện tại của tất cả nhà xe
SELECT SUM(CongNo) AS TongCongNo FROM NhaXe;

-- 8. Các biên bản xuất bến có chênh lệch khách > 3
SELECT bb.SoBB, l.Tuyen, x.BienSo, bb.SoKhachVe, bb.SoKhachThuc, 
       (bb.SoKhachThuc - bb.SoKhachVe) AS ChenhLech, bb.GhiChu
FROM BienBan bb
JOIN LichTrinh l ON bb.MaLT = l.MaLT
JOIN Xe x ON l.BienSo = x.BienSo
WHERE ABS(bb.SoKhachThuc - bb.SoKhachVe) > 3;

-- 9. Đếm số chuyến theo từng tuyến
SELECT Tuyen, COUNT(*) AS SoChuyen FROM LichTrinh GROUP BY Tuyen;

-- 10. Danh sách tài xế và phụ xe của từng chuyến
SELECT l.MaLT, l.Tuyen, tx.HoTen AS TaiXe, px.HoTen AS PhuXe
FROM LichTrinh l
JOIN TaiXe tx ON l.TaiXe = tx.MaTX
LEFT JOIN TaiXe px ON l.PhuXe = px.MaTX;

-- 11. Nhà xe thanh toán bớt 5 triệu (ví dụ Phương Trang trả nợ)
UPDATE NhaXe SET CongNo = CongNo - 5000000 WHERE MaNhaXe = 1;
SELECT * FROM NhaXe WHERE MaNhaXe = 1;

-- 12. Thêm một lịch trình mới
INSERT INTO LichTrinh (BienSo, Tuyen, GioVao, MaBai, TaiXe, PhuXe, TrangThai)
VALUES ('51B-123.45', 'SG-DL', '2026-05-01 09:00', 1, 1, 2, N'Chờ');
SELECT * FROM LichTrinh WHERE BienSo = '51B-123.45' AND Tuyen = 'SG-DL' AND CONVERT(DATE, GioVao) = '2026-05-01';

-- 13. Xóa lịch trình chưa có biên bản xuất bến
DELETE FROM LichTrinh 
WHERE MaLT NOT IN (SELECT DISTINCT MaLT FROM BienBan);
SELECT * FROM LichTrinh;

-- 14. Tỷ lệ lấp đầy trung bình của các chuyến đã xuất bến
SELECT AVG(SoKhachThuc * 1.0 / NULLIF(SoKhachVe, 0)) * 100 AS TyLeLapDayTB
FROM BienBan;

-- 15. Doanh thu phí bến bãi đã thu và chưa thu theo nhà xe
SELECT n.TenNhaXe,
       SUM(p.SoTien) AS TongPhi,
       SUM(CASE WHEN p.DaThu = 1 THEN p.SoTien ELSE 0 END) AS DaThu,
       SUM(CASE WHEN p.DaThu = 0 THEN p.SoTien ELSE 0 END) AS ChuaThu
FROM PhieuThu p
JOIN NhaXe n ON p.MaNhaXe = n.MaNhaXe
GROUP BY n.TenNhaXe;