const router = require("express").Router();
const bcrypt = require("bcrypt");
const db = require("./db");
const { chiChuTro, thieu } = require("./middleware");
router.use(chiChuTro);

// Xem danh sách và tìm kiếm: ?ten=&sdt=&cccd=
router.get("/", async (req, res) => {
  const { ten, sdt, cccd } = req.query;
  let sql = "SELECT n.*, p.so_phong FROM nguoithue n LEFT JOIN phong p ON n.phong_id = p.id WHERE 1=1";
  const p = [];
  if (ten) { sql += " AND n.ho_ten LIKE ?"; p.push(`%${ten}%`); }
  if (sdt) { sql += " AND n.so_dien_thoai LIKE ?"; p.push(`%${sdt}%`); }
  if (cccd) { sql += " AND n.cccd LIKE ?"; p.push(`%${cccd}%`); }
  const [rows] = await db.query(sql, p);
  res.json(rows);
});

// Thêm người thuê kèm tài khoản đăng nhập
router.post("/", async (req, res) => {
  const { ho_ten, so_dien_thoai, cccd, ten_dang_nhap, mat_khau } = req.body || {};
  if (thieu(ho_ten, so_dien_thoai, cccd, ten_dang_nhap, mat_khau))
    return res.status(400).json({ message: "Thiếu dữ liệu" });
  const hash = await bcrypt.hash(String(mat_khau), 10);
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [tk] = await conn.query(
      "INSERT INTO taikhoan (ten_dang_nhap, mat_khau, vai_tro) VALUES (?, ?, 'nguoi_thue')",
      [ten_dang_nhap, hash]
    );
    const [r] = await conn.query(
      "INSERT INTO nguoithue (ho_ten, so_dien_thoai, cccd, tai_khoan_id) VALUES (?, ?, ?, ?)",
      [ho_ten, so_dien_thoai, cccd, tk.insertId]
    );
    await conn.commit();
    res.status(201).json({ message: "Thêm thành công", id: r.insertId });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

router.put("/:id", async (req, res) => {
  const { ho_ten, so_dien_thoai, cccd } = req.body || {};
  if (thieu(ho_ten, so_dien_thoai, cccd)) return res.status(400).json({ message: "Thiếu dữ liệu" });
  const [r] = await db.query(
    "UPDATE nguoithue SET ho_ten = ?, so_dien_thoai = ?, cccd = ? WHERE id = ?",
    [ho_ten, so_dien_thoai, cccd, req.params.id]
  );
  if (!r.affectedRows) return res.status(404).json({ message: "Không tìm thấy người thuê" });
  res.json({ message: "Cập nhật thành công" });
});

router.put("/:id/gan-phong", async (req, res) => {
  const { phong_id } = req.body || {};
  if (thieu(phong_id)) return res.status(400).json({ message: "Thiếu mã phòng" });
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[phong]] = await conn.query("SELECT trang_thai FROM phong WHERE id = ? FOR UPDATE", [phong_id]);
    const [[nguoi]] = await conn.query("SELECT phong_id FROM nguoithue WHERE id = ?", [req.params.id]);
    if (!nguoi || !phong || phong.trang_thai !== "Trống") {
      await conn.rollback();
      return res.status(400).json({ message: "Người thuê không tồn tại hoặc phòng không trống" });
    }
    await conn.query("UPDATE nguoithue SET phong_id = ? WHERE id = ?", [phong_id, req.params.id]);
    await conn.query("UPDATE phong SET trang_thai = 'Đang thuê' WHERE id = ?", [phong_id]);
    // Phòng cũ không còn ai thì trả về Trống
    if (nguoi.phong_id)
      await conn.query(
        "UPDATE phong SET trang_thai = 'Trống' WHERE id = ? AND NOT EXISTS (SELECT 1 FROM nguoithue WHERE phong_id = ?)",
        [nguoi.phong_id, nguoi.phong_id]
      );
    await conn.commit();
    res.json({ message: "Gán phòng thành công" });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

router.delete("/:id", async (req, res) => {
  const [[nguoi]] = await db.query("SELECT * FROM nguoithue WHERE id = ?", [req.params.id]);
  if (!nguoi) return res.status(404).json({ message: "Không tìm thấy người thuê" });
  const [[{ n }]] = await db.query("SELECT COUNT(*) AS n FROM hopdong WHERE nguoi_thue_id = ?", [nguoi.id]);
  if (n) return res.status(400).json({ message: "Người thuê đã có hợp đồng, không xóa được" });
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query("DELETE FROM nguoithue WHERE id = ?", [nguoi.id]);
    if (nguoi.tai_khoan_id) await conn.query("DELETE FROM taikhoan WHERE id = ?", [nguoi.tai_khoan_id]);
    if (nguoi.phong_id)
      await conn.query(
        "UPDATE phong SET trang_thai = 'Trống' WHERE id = ? AND NOT EXISTS (SELECT 1 FROM nguoithue WHERE phong_id = ?)",
        [nguoi.phong_id, nguoi.phong_id]
      );
    await conn.commit();
    res.json({ message: "Xóa thành công" });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

module.exports = router;