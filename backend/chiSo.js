const router = require("express").Router();
const db = require("./db");
const { chiChuTro, thieu } = require("./middleware");
router.use(chiChuTro);

router.get("/", async (req, res) => {
  const { phong_id, thang } = req.query;
  let sql = "SELECT c.*, p.so_phong FROM chisodiennuoc c JOIN phong p ON c.phong_id = p.id WHERE 1=1";
  const p = [];
  if (phong_id) { sql += " AND c.phong_id = ?"; p.push(phong_id); }
  if (thang) { sql += " AND c.thang = ?"; p.push(thang); }
  const [rows] = await db.query(sql + " ORDER BY c.thang DESC, p.so_phong", p);
  res.json(rows);
});

router.post("/", async (req, res) => {
  const b = req.body || {};
  if (thieu(b.phong_id, b.thang, b.dien_moi, b.nuoc_moi)) return res.status(400).json({ message: "Thiếu dữ liệu" });
  const [[truoc]] = await db.query(
    "SELECT dien_moi, nuoc_moi FROM chisodiennuoc WHERE phong_id = ? AND thang < ? ORDER BY thang DESC LIMIT 1",
    [b.phong_id, b.thang]
  );
  // Tháng đầu tiên của phòng thì phải gửi kèm dien_cu, nuoc_cu
  const dienCu = truoc ? truoc.dien_moi : b.dien_cu;
  const nuocCu = truoc ? truoc.nuoc_moi : b.nuoc_cu;
  if (thieu(dienCu, nuocCu)) return res.status(400).json({ message: "Cần nhập chỉ số cũ cho tháng đầu tiên" });
  if (Number(b.dien_moi) < Number(dienCu) || Number(b.nuoc_moi) < Number(nuocCu))
    return res.status(400).json({ message: "Chỉ số mới không được nhỏ hơn chỉ số cũ" });
  const [r] = await db.query(
    "INSERT INTO chisodiennuoc (phong_id, thang, dien_cu, dien_moi, nuoc_cu, nuoc_moi) VALUES (?, ?, ?, ?, ?, ?)",
    [b.phong_id, b.thang, dienCu, b.dien_moi, nuocCu, b.nuoc_moi]
  );
  res.status(201).json({ message: "Lưu thành công", id: r.insertId });
});

// Tìm bản ghi và chặn nếu tháng đó đã có hóa đơn
async function layChiSoSuaDuoc(id, res) {
  const [[cs]] = await db.query("SELECT * FROM chisodiennuoc WHERE id = ?", [id]);
  if (!cs) return void res.status(404).json({ message: "Không tìm thấy bản ghi" });
  const [hd] = await db.query("SELECT id FROM hoadon WHERE phong_id = ? AND thang = ?", [cs.phong_id, cs.thang]);
  if (hd.length) return void res.status(400).json({ message: "Tháng này đã có hóa đơn" });
  return cs;
}

router.put("/:id", async (req, res) => {
  const { dien_moi, nuoc_moi } = req.body || {};
  if (thieu(dien_moi, nuoc_moi)) return res.status(400).json({ message: "Thiếu dữ liệu" });
  const cs = await layChiSoSuaDuoc(req.params.id, res);
  if (!cs) return;
  if (Number(dien_moi) < cs.dien_cu || Number(nuoc_moi) < cs.nuoc_cu)
    return res.status(400).json({ message: "Chỉ số mới không được nhỏ hơn chỉ số cũ" });
  await db.query("UPDATE chisodiennuoc SET dien_moi = ?, nuoc_moi = ? WHERE id = ?", [dien_moi, nuoc_moi, cs.id]);
  res.json({ message: "Cập nhật thành công" });
});

router.delete("/:id", async (req, res) => {
  const cs = await layChiSoSuaDuoc(req.params.id, res);
  if (!cs) return;
  await db.query("DELETE FROM chisodiennuoc WHERE id = ?", [cs.id]);
  res.json({ message: "Xóa thành công" });
});

module.exports = router;