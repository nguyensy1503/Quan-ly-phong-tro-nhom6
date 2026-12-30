require("dotenv").config({ quiet: true });
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./auth"));
app.use("/api/phong", require("./phong"));
app.use("/api/nguoi-thue", require("./nguoiThue"));
app.use("/api/hop-dong", require("./hopDong"));
app.use("/api/chi-so", require("./chiSo"));
app.use("/api/hoa-don", require("./hoaDon"));
app.use("/api/thanh-toan", require("./thanhToan"));
app.use("/api/cong-no", require("./congNo"));
app.use("/api/thong-ke", require("./thongKe"));

// Bắt lỗi chung (Express 5 tự chuyển lỗi của hàm async vào đây)
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === "ER_DUP_ENTRY")
    return res.status(400).json({ message: "Dữ liệu bị trùng" });
  if (err.code === "ER_ROW_IS_REFERENCED_2")
    return res.status(400).json({ message: "Không xóa được vì còn dữ liệu liên quan" });
  res.status(err.status || 500).json({ message: "Lỗi xử lý yêu cầu" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server chạy ở http://localhost:${PORT}`));
