import { useState, useEffect } from "react";
import "./App.css";
import { apiFetch } from "./api";
import Login from "./components/Login";

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("tong-quan");
  const [dangTai, setDangTai] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setDangTai(false);
      return;
    }
    apiFetch("/auth/me")
      .then((data) => {
        setUser(data);
        setActiveTab(
          data.vai_tro === "chu_tro" ? "tong-quan" : "hoa-don-cua-toi"
        );
      })
      .catch(() => {
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => setDangTai(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  if (dangTai) return <p style={{ padding: 24 }}>Đang tải...</p>;
  if (!user) {
    return (
      <Login
        onLoginSuccess={(data) => {
          const u = data.user || {
            ten_dang_nhap: "admin",
            vai_tro: data.vai_tro,
          };
          setUser(u);
          setActiveTab(
            u.vai_tro === "chu_tro" ? "tong-quan" : "hoa-don-cua-toi"
          );
        }}
      />
    );
  }

  const isChuTro = user.vai_tro === "chu_tro";

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          Phòng trọ <span className="brand-dot"></span> 6
        </div>

        {isChuTro ? (
          <>
            <button
              className={`menu-btn ${activeTab === "tong-quan" ? "active" : ""}`}
              onClick={() => setActiveTab("tong-quan")}
            >
              Tổng quan
            </button>
            <div className="menu-group">Quản lý</div>
            <button
              className={`menu-btn ${activeTab === "phong" ? "active" : ""}`}
              onClick={() => setActiveTab("phong")}
            >
              Phòng
            </button>
            <button
              className={`menu-btn ${activeTab === "nguoi-thue" ? "active" : ""}`}
              onClick={() => setActiveTab("nguoi-thue")}
            >
              Người thuê
            </button>
            <button
              className={`menu-btn ${activeTab === "hop-dong" ? "active" : ""}`}
              onClick={() => setActiveTab("hop-dong")}
            >
              Hợp đồng
            </button>
            <button
              className={`menu-btn ${activeTab === "sap-het-han" ? "active" : ""}`}
              onClick={() => setActiveTab("sap-het-han")}
            >
              Sắp hết hạn
            </button>
            <div className="menu-group">Điện nước & tiền</div>
            <button
              className={`menu-btn ${activeTab === "chi-so" ? "active" : ""}`}
              onClick={() => setActiveTab("chi-so")}
            >
              Chỉ số điện nước
            </button>
            <button
              className={`menu-btn ${activeTab === "hoa-don" ? "active" : ""}`}
              onClick={() => setActiveTab("hoa-don")}
            >
              Hóa đơn
            </button>
            <button
              className={`menu-btn ${activeTab === "thanh-toan" ? "active" : ""}`}
              onClick={() => setActiveTab("thanh-toan")}
            >
              Thanh toán
            </button>
            <button
              className={`menu-btn ${activeTab === "cong-no" ? "active" : ""}`}
              onClick={() => setActiveTab("cong-no")}
            >
              Công nợ
            </button>
            <button
              className={`menu-btn ${activeTab === "thong-ke" ? "active" : ""}`}
              onClick={() => setActiveTab("thong-ke")}
            >
              Thống kê doanh thu
            </button>
          </>
        ) : (
          <>
            <button
              className={`menu-btn ${activeTab === "hoa-don-cua-toi" ? "active" : ""}`}
              onClick={() => setActiveTab("hoa-don-cua-toi")}
            >
              Hóa đơn của tôi
            </button>
            <button
              className={`menu-btn ${activeTab === "hop-dong-cua-toi" ? "active" : ""}`}
              onClick={() => setActiveTab("hop-dong-cua-toi")}
            >
              Hợp đồng của tôi
            </button>
          </>
        )}
      </aside>

      <div className="main-area">
        <header className="topbar">
          <h2>Quản lý phòng trọ - Nhóm 6</h2>
          <div className="user-info">
            <div className="user-meta">
              <strong>{user.ten_dang_nhap || "Người dùng"}</strong>
              <span>{isChuTro ? "Chủ trọ" : "Người thuê"}</span>
            </div>
            <button className="btn-outline" onClick={handleLogout}>
              Đăng xuất
            </button>
          </div>
        </header>

        <main className="content">
          {activeTab === "tong-quan" && (
            <div className="card">
              <h3>Chào mừng Chủ trọ!</h3>
              <p>Hãy chọn mục ở menu bên trái để quản lý.</p>
            </div>
          )}
          {activeTab !== "tong-quan" && (
            <div className="card">
              <p>
                Đang hiển thị mục: <strong>{activeTab}</strong>
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;