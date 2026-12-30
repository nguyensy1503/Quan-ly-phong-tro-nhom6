import { useState } from "react";
import { apiFetch } from "../api";

function Login({ onLoginSuccess }) {
  const [tenDangNhap, setTenDangNhap] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [loi, setLoi] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoi("");
    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          ten_dang_nhap: tenDangNhap,
          mat_khau: matKhau,
        }),
      });
      localStorage.setItem("token", data.token);
      onLoginSuccess(data);
    } catch (err) {
      setLoi(err.message || "Sai tên đăng nhập hoặc mật khẩu!");
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <h1>Nhà trọ gọn gàng, tiền thu rõ ràng</h1>
        <p>
          Theo dõi phòng, hợp đồng, điện nước và công nợ ở một nơi. Người thuê
          tự xem hóa đơn của mình.
        </p>
      </div>
      <div className="login-right">
        <form className="login-box" onSubmit={handleSubmit}>
          <h2>Đăng nhập</h2>
          {loi && <p className="error-text">{loi}</p>}
          <div className="form-group">
            <label>Tên đăng nhập</label>
            <input
              type="text"
              value={tenDangNhap}
              onChange={(e) => setTenDangNhap(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Mật khẩu</label>
            <input
              type="password"
              value={matKhau}
              onChange={(e) => setMatKhau(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn-primary"
            style={{ width: "100%" }}
          >
            Đăng nhập
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;