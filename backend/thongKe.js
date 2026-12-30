const router = require("express").Router();
const db = require("./db");
const { chiChuTro } = require("./middleware");

router.get("/doanh-thu", chiChuTro, async (req, res) => {
  const nam = req.query.nam || new Date().getFullYear();
  const [rows] = await db.query(
    `SELECT DATE_FORMAT(ngay_thanh_toan, '%Y-%m') AS thang, SUM(so_tien) AS doanh_thu
     FROM thanhtoan WHERE YEAR(ngay_thanh_toan) = ? GROUP BY thang ORDER BY thang`,
    [nam]
  );
  res.json(rows);
});

module.exports = router;
