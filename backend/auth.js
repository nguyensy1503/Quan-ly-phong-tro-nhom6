const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db");

const JWT_SECRET = "bi_mat_nhom_6_quan_ly_phong_tro";

// POST /api/auth/login - Đăng nhập
router.post("/login", (req, res) => {
  const { ten_dang_nhap, mat_khau } = req.body;

  if (!ten_dang_nhap || !mat_khau) {
    return res.status(400).json({ message: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu" });
  }

  db.query(
    "SELECT * FROM taikhoan WHERE ten_dang_nhap = ?",
    [ten_dang_nhap],
    async (err, data) => {
      if (err) {
        return res.status(500).json({ message: "Lỗi truy vấn cơ sở dữ liệu" });
      }
      if (data.length === 0) {
        return res.status(401).json({ message: "Tên đăng nhập không tồn tại" });
      }

      const user = data[0];
      const match = await bcrypt.compare(mat_khau, user.mat_khau);
      if (!match) {
        return res.status(401).json({ message: "Mật khẩu không đúng" });
      }

      const token = jwt.sign(
        { id: user.id, vai_tro: user.vai_tro },
        JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        message: "Đăng nhập thành công",
        token,
        user: {
          id: user.id,
          ten_dang_nhap: user.ten_dang_nhap,
          vai_tro: user.vai_tro
        }
      });
    }
  );
});

// GET /api/auth/me - Lấy thông tin tài khoản hiện tại từ token
router.get("/me", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Chưa đăng nhập" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    db.query(
      "SELECT id, ten_dang_nhap, vai_tro FROM taikhoan WHERE id = ?",
      [decoded.id],
      (err, data) => {
        if (err) {
          return res.status(500).json({ message: "Lỗi truy vấn cơ sở dữ liệu" });
        }
        if (data.length === 0) {
          return res.status(404).json({ message: "Không tìm thấy tài khoản" });
        }
        res.json(data[0]);
      }
    );
  } catch (error) {
    return res.status(401).json({ message: "Token không hợp lệ hoặc đã hết hạn" });
  }
});

module.exports = router;