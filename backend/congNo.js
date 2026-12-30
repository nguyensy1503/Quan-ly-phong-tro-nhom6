const router = require("express").Router();
const db = require("./db");
const { chiChuTro } = require("./middleware");

router.get("/", chiChuTro, async (req, res) => {
  const [rows] = await db.query(
    `SELECT h.id, p.so_phong, h.thang, h.tong_tien,
       COALESCE(SUM(t.so_tien), 0) AS da_tra,
       h.tong_tien - COALESCE(SUM(t.so_tien), 0) AS con_no
     FROM hoadon h
     JOIN phong p ON h.phong_id = p.id
     LEFT JOIN thanhtoan t ON t.hoa_don_id = h.id
     GROUP BY h.id, p.so_phong, h.thang, h.tong_tien
     HAVING con_no > 0`
  );
  const tong_no = rows.reduce((s, r) => s + Number(r.con_no), 0);
  res.json({ danh_sach: rows, tong_no });
});

module.exports = router;