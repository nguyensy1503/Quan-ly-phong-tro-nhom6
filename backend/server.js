const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

// Mới có mỗi auth.js nên chỉ nạp mỗi file này
const auth = require("./auth");
app.use("/api/auth", auth);

app.get("/", (req, res) => {
  res.send("Backend Quan ly phong tro dang chay!");
});

app.listen(3000, () => {
  console.log("Server dang chay tai http://localhost:3000");
});