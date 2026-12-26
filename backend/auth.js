const router = require("express").Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db");
const { kiemTraDangNhap } = require("./middleware");

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { ten_dang_nhap, mat_khau } = req.body || {};
  if (!ten_dang_nhap || !mat_khau)
    return res.status(400).json({ message: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu" });

  const [[user]] = await db.query("SELECT * FROM TaiKhoan WHERE ten_dang_nhap = ?", [ten_dang_nhap]);
  if (!user || !(await bcrypt.compare(String(mat_khau), user.mat_khau)))
    return res.status(401).json({ message: "Sai tên đăng nhập hoặc mật khẩu" });

  const token = jwt.sign({ id: user.id, vai_tro: user.vai_tro }, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, vai_tro: user.vai_tro });
});

// GET /api/auth/me
router.get("/me", kiemTraDangNhap, async (req, res) => {
  const [[user]] = await db.query("SELECT id, ten_dang_nhap, vai_tro FROM TaiKhoan WHERE id = ?", [req.user.id]);
  if (!user) return res.status(401).json({ message: "Tài khoản không còn tồn tại" });
  res.json(user);
});

module.exports = router;
