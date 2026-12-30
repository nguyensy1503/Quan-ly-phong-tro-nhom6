const router = require("express").Router();
const db = require("./db");
const { chiChuTro, chiNguoiThue, thieu } = require("./middleware");

const DS = "SELECT h.*, p.so_phong FROM hoadon h JOIN phong p ON h.phong_id = p.id";

router.get("/cua-toi", chiNguoiThue, async (req, res) => {
  const [rows] = await db.query(
    DS + ` JOIN hopdong hd ON h.hop_dong_id = hd.id
      JOIN nguoithue n ON hd.nguoi_thue_id = n.id
      WHERE n.tai_khoan_id = ? ORDER BY h.thang DESC`,
    [req.user.id]
  );
  res.json(rows);
});

// Lọc: ?thang=&trang_thai=
router.get("/", chiChuTro, async (req, res) => {
  const { thang, trang_thai } = req.query;
  let sql = DS + " WHERE 1=1";
  const p = [];
  if (thang) { sql += " AND h.thang = ?"; p.push(thang); }
  if (trang_thai) { sql += " AND h.trang_thai = ?"; p.push(trang_thai); }
  const [rows] = await db.query(sql + " ORDER BY h.thang DESC, p.so_phong", p);
  res.json(rows);
});

router.post("/", chiChuTro, async (req, res) => {
  const { phong_id, thang } = req.body || {};
  if (thieu(phong_id, thang)) return res.status(400).json({ message: "Thiếu phòng hoặc tháng" });
  const [cu] = await db.query("SELECT id FROM hoadon WHERE phong_id = ? AND thang = ?", [phong_id, thang]);
  if (cu.length) return res.status(400).json({ message: "Hóa đơn tháng này đã được tạo" });
  const [[hd]] = await db.query("SELECT * FROM hopdong WHERE phong_id = ? AND trang_thai = 'Còn hiệu lực'", [phong_id]);
  if (!hd) return res.status(400).json({ message: "Phòng chưa có hợp đồng còn hiệu lực" });
  const [[cs]] = await db.query("SELECT * FROM chisodiennuoc WHERE phong_id = ? AND thang = ?", [phong_id, thang]);
  if (!cs) return res.status(400).json({ message: "Chưa nhập chỉ số điện nước tháng này" });

  const hoaDon = {
    hop_dong_id: hd.id,
    phong_id: hd.phong_id,
    thang,
    tien_phong: Number(hd.gia_thue),
    tien_dien: (cs.dien_moi - cs.dien_cu) * Number(hd.don_gia_dien),
    tien_nuoc: (cs.nuoc_moi - cs.nuoc_cu) * Number(hd.don_gia_nuoc),
    tien_dich_vu: Number(hd.tien_dich_vu),
  };
  hoaDon.tong_tien = hoaDon.tien_phong + hoaDon.tien_dien + hoaDon.tien_nuoc + hoaDon.tien_dich_vu;
  const [r] = await db.query("INSERT INTO hoadon SET ?", [hoaDon]);
  res.status(201).json({ id: r.insertId, ...hoaDon, trang_thai: "Chưa thanh toán" });
});

module.exports = router;