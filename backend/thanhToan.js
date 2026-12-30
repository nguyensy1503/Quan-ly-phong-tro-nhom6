const router = require("express").Router();
const db = require("./db");
const { chiChuTro, thieu } = require("./middleware");
router.use(chiChuTro);

router.post("/", async (req, res) => {
  const { hoa_don_id, so_tien, ngay_thanh_toan, ghi_chu } = req.body || {};
  if (thieu(hoa_don_id, so_tien, ngay_thanh_toan) || !(Number(so_tien) > 0))
    return res.status(400).json({ message: "Dữ liệu không hợp lệ" });
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [[hd]] = await conn.query("SELECT tong_tien FROM hoadon WHERE id = ? FOR UPDATE", [hoa_don_id]);
    const [[{ da_tra }]] = await conn.query(
      "SELECT COALESCE(SUM(so_tien), 0) AS da_tra FROM thanhtoan WHERE hoa_don_id = ?", [hoa_don_id]
    );
    const conNo = hd ? Number(hd.tong_tien) - Number(da_tra) : 0;
    if (Number(so_tien) > conNo) {
      await conn.rollback();
      return res.status(400).json({ message: "Số tiền vượt quá số còn nợ" });
    }
    await conn.query(
      "INSERT INTO thanhtoan (hoa_don_id, so_tien, ngay_thanh_toan, ghi_chu) VALUES (?, ?, ?, ?)",
      [hoa_don_id, so_tien, ngay_thanh_toan, ghi_chu || null]
    );
    const trangThai = Number(so_tien) === conNo ? "Đã thanh toán" : "Thanh toán một phần";
    await conn.query("UPDATE hoadon SET trang_thai = ? WHERE id = ?", [trangThai, hoa_don_id]);
    await conn.commit();
    res.status(201).json({ message: "Ghi nhận thành công", trang_thai: trangThai });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

module.exports = router;