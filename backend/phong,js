const router = require("express").Router();
const db = require("./db");
const { chiChuTro, thieu } = require("./middleware");
router.use(chiChuTro);

// Xem danh sách và tìm kiếm: ?so_phong=&trang_thai=
router.get("/", async (req, res) => {
  const { so_phong, trang_thai } = req.query;
  let sql = "SELECT * FROM Phong WHERE 1=1";
  const p = [];
  if (so_phong) { sql += " AND so_phong LIKE ?"; p.push(`%${so_phong}%`); }
  if (trang_thai) { sql += " AND trang_thai = ?"; p.push(trang_thai); }
  const [rows] = await db.query(sql + " ORDER BY so_phong", p);
  res.json(rows);
});

router.post("/", async (req, res) => {
  const { so_phong, gia_phong, dien_tich } = req.body || {};
  if (thieu(so_phong, gia_phong)) return res.status(400).json({ message: "Thiếu số phòng hoặc giá phòng" });
  const [r] = await db.query(
    "INSERT INTO Phong (so_phong, gia_phong, dien_tich) VALUES (?, ?, ?)",
    [so_phong, gia_phong, dien_tich || null]
  );
  res.status(201).json({ message: "Thêm thành công", id: r.insertId });
});

router.put("/:id", async (req, res) => {
  const { so_phong, gia_phong, dien_tich, trang_thai } = req.body || {};
  if (thieu(so_phong, gia_phong, trang_thai)) return res.status(400).json({ message: "Thiếu dữ liệu" });
  const [r] = await db.query(
    "UPDATE Phong SET so_phong = ?, gia_phong = ?, dien_tich = ?, trang_thai = ? WHERE id = ?",
    [so_phong, gia_phong, dien_tich || null, trang_thai, req.params.id]
  );
  if (!r.affectedRows) return res.status(404).json({ message: "Không tìm thấy phòng" });
  res.json({ message: "Cập nhật thành công" });
});

router.delete("/:id", async (req, res) => {
  const [[{ n }]] = await db.query("SELECT COUNT(*) AS n FROM HopDong WHERE phong_id = ?", [req.params.id]);
  if (n) return res.status(400).json({ message: "Phòng đã có hợp đồng, không xóa được" });
  const [r] = await db.query("DELETE FROM Phong WHERE id = ?", [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: "Không tìm thấy phòng" });
  res.json({ message: "Xóa thành công" });
});

module.exports = router;
