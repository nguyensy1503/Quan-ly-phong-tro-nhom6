const jwt = require("jsonwebtoken");

function kiemTraDangNhap(req, res, next) {
  const token = (req.headers.authorization || "").split(" ")[1];
  if (!token) return res.status(401).json({ message: "Chưa đăng nhập" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Token sai hoặc hết hạn" });
  }
}

const kiemTraVaiTro = (vaiTro) => (req, res, next) => {
  if (req.user.vai_tro !== vaiTro)
    return res.status(403).json({ message: "Không đủ quyền" });
  next();
};

const chiChuTro = [kiemTraDangNhap, kiemTraVaiTro("chu_tro")];
const chiNguoiThue = [kiemTraDangNhap, kiemTraVaiTro("nguoi_thue")];

// Trả về true nếu có trường bị bỏ trống
const thieu = (...ds) => ds.some((v) => v === undefined || v === null || v === "");

module.exports = { kiemTraDangNhap, kiemTraVaiTro, chiChuTro, chiNguoiThue, thieu };