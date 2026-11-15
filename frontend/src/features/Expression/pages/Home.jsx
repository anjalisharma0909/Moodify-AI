import React from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import FaceExpression from "../components/FaceExpression";

const Home = () => {
  const { user, handleLogout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    try {
      await handleLogout();
    } finally {
      navigate("/login");
    }
  };

  return (
    <div>
      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1rem 2rem",
          backgroundColor: "#1f1f1f",
          color: "#fff",
          borderBottom: "1px solid #333"
        }}
      >
        <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Day-25 Face Expression</h2>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <span>Welcome, <strong>{user?.username || user?.email}</strong></span>
          <button
            onClick={onLogout}
            style={{
              padding: "0.5rem 1rem",
              backgroundColor: "#e53e3e",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "600"
            }}
          >
            Logout
          </button>
        </div>
      </nav>
      <FaceExpression />
    </div>
  );
};

export default Home;
