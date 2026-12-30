const router = require("express").Router();
const db = require("./db");
const { chiChuTro, chiNguoiThue, thieu } = require("./middleware");

const DS = `SELECT h.*, p.so_phong, n.ho_ten FROM hopdong h
  JOIN phong p ON h.phong_id = p.id
  JOIN nguoithue n ON h.nguoi_thue_id = n.id`;

router.get("/cua-toi", chiNguoiThue, async (req, res) => {
  const [rows] = await db.query(DS + " WHERE n.tai_khoan_id = ?", [req.user.id]);
  res.json(rows);
});

router.get("/", chiChuTro, async (req, res) => {
  const [rows] = await db.query(DS);
  res.json(rows);
});

router.get("/sap-het-han", chiChuTro, async (req, res) => {
  const [rows] = await db.query(
    DS + ` WHERE h.trang_thai = 'Còn hiệu lực'
      AND h.ngay_ket_thuc BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
      ORDER BY h.ngay_ket_thuc`
  );
  res.json(rows);
});

router.post("/", chiChuTro, async (req, res) => {
  const b = req.body || {};
  if (thieu(b.phong_id, b.nguoi_thue_id, b.ngay_bat_dau, b.ngay_ket_thuc, b.gia_thue, b.don_gia_dien, b.don_gia_nuoc))
    return res.status(400).json({ message: "Thiếu dữ liệu" });
  if (b.ngay_ket_thuc <= b.ngay_bat_dau)
    return res.status(400).json({ message: "Ngày kết thúc phải sau ngày bắt đầu" });
  const [cu] = await db.query("SELECT id FROM hopdong WHERE phong_id = ? AND trang_thai = 'Còn hiệu lực'", [b.phong_id]);
  if (cu.length) return res.status(400).json({ message: "Phòng đang có hợp đồng còn hiệu lực" });
  const [r] = await db.query(
    `INSERT INTO hopdong (phong_id, nguoi_thue_id, ngay_bat_dau, ngay_ket_thuc, gia_thue, tien_coc,
      don_gia_dien, don_gia_nuoc, tien_dich_vu, trang_thai) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Còn hiệu lực')`,
    [b.phong_id, b.nguoi_thue_id, b.ngay_bat_dau, b.ngay_ket_thuc, b.gia_thue, b.tien_coc || 0,
      b.don_gia_dien, b.don_gia_nuoc, b.tien_dich_vu || 0]
  );
  res.status(201).json({ message: "Thêm thành công", id: r.insertId });
});

router.put("/:id", chiChuTro, async (req, res) => {
  const b = req.body || {};
  if (thieu(b.ngay_ket_thuc, b.gia_thue, b.don_gia_dien, b.don_gia_nuoc, b.tien_dich_vu, b.trang_thai))
    return res.status(400).json({ message: "Thiếu dữ liệu" });
  const [r] = await db.query(
    "UPDATE hopdong SET ngay_ket_thuc = ?, gia_thue = ?, don_gia_dien = ?, don_gia_nuoc = ?, tien_dich_vu = ?, trang_thai = ? WHERE id = ?",
    [b.ngay_ket_thuc, b.gia_thue, b.don_gia_dien, b.don_gia_nuoc, b.tien_dich_vu, b.trang_thai, req.params.id]
  );
  if (!r.affectedRows) return res.status(404).json({ message: "Không tìm thấy hợp đồng" });
  res.json({ message: "Cập nhật thành công" });
});

router.delete("/:id", chiChuTro, async (req, res) => {
  const [[{ n }]] = await db.query("SELECT COUNT(*) AS n FROM hoadon WHERE hop_dong_id = ?", [req.params.id]);
  if (n) return res.status(400).json({ message: "Hợp đồng đã có hóa đơn, không xóa được" });
  const [r] = await db.query("DELETE FROM hopdong WHERE id = ?", [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: "Không tìm thấy hợp đồng" });
  res.json({ message: "Xóa thành công" });
});

module.exports = router;