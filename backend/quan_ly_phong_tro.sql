-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th12 23, 2026 lúc 11:03 AM
-- Phiên bản máy phục vụ: 10.11.19-MariaDB
-- Phiên bản PHP: 8.4.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `quan_ly_phong_tro`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `chisodiennuoc`
--

CREATE TABLE `chisodiennuoc` (
  `id` int(11) NOT NULL,
  `phong_id` int(11) NOT NULL,
  `thang` char(7) NOT NULL,
  `dien_cu` int(11) NOT NULL,
  `dien_moi` int(11) NOT NULL,
  `nuoc_cu` int(11) NOT NULL,
  `nuoc_moi` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `chisodiennuoc`
--

INSERT INTO `chisodiennuoc` (`id`, `phong_id`, `thang`, `dien_cu`, `dien_moi`, `nuoc_cu`, `nuoc_moi`) VALUES
(1, 1, '2026-11', 100, 180, 20, 26);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hoadon`
--

CREATE TABLE `hoadon` (
  `id` int(11) NOT NULL,
  `hop_dong_id` int(11) NOT NULL,
  `phong_id` int(11) NOT NULL,
  `thang` char(7) NOT NULL,
  `tien_phong` decimal(12,0) NOT NULL,
  `tien_dien` decimal(12,0) NOT NULL,
  `tien_nuoc` decimal(12,0) NOT NULL,
  `tien_dich_vu` decimal(12,0) NOT NULL,
  `tong_tien` decimal(12,0) NOT NULL,
  `trang_thai` varchar(30) NOT NULL DEFAULT 'Chưa thanh toán'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hoadon`
--

INSERT INTO `hoadon` (`id`, `hop_dong_id`, `phong_id`, `thang`, `tien_phong`, `tien_dien`, `tien_nuoc`, `tien_dich_vu`, `tong_tien`, `trang_thai`) VALUES
(1, 1, 1, '2026-11', 2500000, 280000, 120000, 150000, 3050000, 'Thanh toán một phần');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hopdong`
--

CREATE TABLE `hopdong` (
  `id` int(11) NOT NULL,
  `phong_id` int(11) NOT NULL,
  `nguoi_thue_id` int(11) NOT NULL,
  `ngay_bat_dau` date NOT NULL,
  `ngay_ket_thuc` date NOT NULL,
  `gia_thue` decimal(12,0) NOT NULL,
  `tien_coc` decimal(12,0) DEFAULT NULL,
  `don_gia_dien` decimal(10,0) NOT NULL,
  `don_gia_nuoc` decimal(10,0) NOT NULL,
  `tien_dich_vu` decimal(12,0) NOT NULL DEFAULT 0,
  `trang_thai` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `hopdong`
--

INSERT INTO `hopdong` (`id`, `phong_id`, `nguoi_thue_id`, `ngay_bat_dau`, `ngay_ket_thuc`, `gia_thue`, `tien_coc`, `don_gia_dien`, `don_gia_nuoc`, `tien_dich_vu`, `trang_thai`) VALUES
(1, 1, 1, '2026-01-15', '2027-01-14', 2500000, 2500000, 3500, 20000, 150000, 'Còn hiệu lực');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `nguoithue`
--

CREATE TABLE `nguoithue` (
  `id` int(11) NOT NULL,
  `ho_ten` varchar(100) NOT NULL,
  `so_dien_thoai` varchar(15) NOT NULL,
  `cccd` varchar(12) NOT NULL,
  `phong_id` int(11) DEFAULT NULL,
  `tai_khoan_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `nguoithue`
--

INSERT INTO `nguoithue` (`id`, `ho_ten`, `so_dien_thoai`, `cccd`, `phong_id`, `tai_khoan_id`) VALUES
(1, 'Nguyễn Văn A', '0900000001', '000000000001', 1, 2),
(2, 'Trần Thị B', '0900000002', '000000000002', NULL, NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `phong`
--

CREATE TABLE `phong` (
  `id` int(11) NOT NULL,
  `so_phong` varchar(10) NOT NULL,
  `gia_phong` decimal(12,0) NOT NULL,
  `dien_tich` decimal(5,1) DEFAULT NULL,
  `trang_thai` varchar(20) NOT NULL DEFAULT 'Trống'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `phong`
--

INSERT INTO `phong` (`id`, `so_phong`, `gia_phong`, `dien_tich`, `trang_thai`) VALUES
(1, 'P101', 2500000, 20.0, 'Đang thuê'),
(2, 'P102', 3000000, 25.0, 'Trống'),
(3, 'P103', 2800000, 22.0, 'Bảo trì');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `taikhoan`
--

CREATE TABLE `taikhoan` (
  `id` int(11) NOT NULL,
  `ten_dang_nhap` varchar(50) NOT NULL,
  `mat_khau` varchar(255) NOT NULL,
  `vai_tro` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `taikhoan`
--

INSERT INTO `taikhoan` (`id`, `ten_dang_nhap`, `mat_khau`, `vai_tro`) VALUES
(1, 'chutro', '$2b$10$62PEGIWUcov.rqP7aRTlO.3fCOHhEjTFcW7WPPS1BLwcJ/ZdjfMDK', 'chu_tro'),
(2, 'nguoithue1', '$2b$10$62PEGIWUcov.rqP7aRTlO.3fCOHhEjTFcW7WPPS1BLwcJ/ZdjfMDK', 'nguoi_thue');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `thanhtoan`
--

CREATE TABLE `thanhtoan` (
  `id` int(11) NOT NULL,
  `hoa_don_id` int(11) NOT NULL,
  `so_tien` decimal(12,0) NOT NULL CHECK (`so_tien` > 0),
  `ngay_thanh_toan` date NOT NULL,
  `ghi_chu` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `thanhtoan`
--

INSERT INTO `thanhtoan` (`id`, `hoa_don_id`, `so_tien`, `ngay_thanh_toan`, `ghi_chu`) VALUES
(1, 1, 2000000, '2026-12-05', 'Trả đợt 1');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `chisodiennuoc`
--
ALTER TABLE `chisodiennuoc`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `phong_id` (`phong_id`,`thang`);

--
-- Chỉ mục cho bảng `hoadon`
--
ALTER TABLE `hoadon`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `phong_id` (`phong_id`,`thang`),
  ADD KEY `hop_dong_id` (`hop_dong_id`);

--
-- Chỉ mục cho bảng `hopdong`
--
ALTER TABLE `hopdong`
  ADD PRIMARY KEY (`id`),
  ADD KEY `phong_id` (`phong_id`),
  ADD KEY `nguoi_thue_id` (`nguoi_thue_id`);

--
-- Chỉ mục cho bảng `nguoithue`
--
ALTER TABLE `nguoithue`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `cccd` (`cccd`),
  ADD UNIQUE KEY `tai_khoan_id` (`tai_khoan_id`),
  ADD KEY `phong_id` (`phong_id`);

--
-- Chỉ mục cho bảng `phong`
--
ALTER TABLE `phong`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `so_phong` (`so_phong`);

--
-- Chỉ mục cho bảng `taikhoan`
--
ALTER TABLE `taikhoan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `ten_dang_nhap` (`ten_dang_nhap`);

--
-- Chỉ mục cho bảng `thanhtoan`
--
ALTER TABLE `thanhtoan`
  ADD PRIMARY KEY (`id`),
  ADD KEY `hoa_don_id` (`hoa_don_id`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `chisodiennuoc`
--
ALTER TABLE `chisodiennuoc`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `hoadon`
--
ALTER TABLE `hoadon`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `hopdong`
--
ALTER TABLE `hopdong`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT cho bảng `nguoithue`
--
ALTER TABLE `nguoithue`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `phong`
--
ALTER TABLE `phong`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `taikhoan`
--
ALTER TABLE `taikhoan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `thanhtoan`
--
ALTER TABLE `thanhtoan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Ràng buộc đối với các bảng kết xuất
--

--
-- Ràng buộc cho bảng `chisodiennuoc`
--
ALTER TABLE `chisodiennuoc`
  ADD CONSTRAINT `chisodiennuoc_ibfk_1` FOREIGN KEY (`phong_id`) REFERENCES `phong` (`id`);

--
-- Ràng buộc cho bảng `hoadon`
--
ALTER TABLE `hoadon`
  ADD CONSTRAINT `hoadon_ibfk_1` FOREIGN KEY (`hop_dong_id`) REFERENCES `hopdong` (`id`),
  ADD CONSTRAINT `hoadon_ibfk_2` FOREIGN KEY (`phong_id`) REFERENCES `phong` (`id`);

--
-- Ràng buộc cho bảng `hopdong`
--
ALTER TABLE `hopdong`
  ADD CONSTRAINT `hopdong_ibfk_1` FOREIGN KEY (`phong_id`) REFERENCES `phong` (`id`),
  ADD CONSTRAINT `hopdong_ibfk_2` FOREIGN KEY (`nguoi_thue_id`) REFERENCES `nguoithue` (`id`);

--
-- Ràng buộc cho bảng `nguoithue`
--
ALTER TABLE `nguoithue`
  ADD CONSTRAINT `nguoithue_ibfk_1` FOREIGN KEY (`phong_id`) REFERENCES `phong` (`id`),
  ADD CONSTRAINT `nguoithue_ibfk_2` FOREIGN KEY (`tai_khoan_id`) REFERENCES `taikhoan` (`id`);

--
-- Ràng buộc cho bảng `thanhtoan`
--
ALTER TABLE `thanhtoan`
  ADD CONSTRAINT `thanhtoan_ibfk_1` FOREIGN KEY (`hoa_don_id`) REFERENCES `hoadon` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
