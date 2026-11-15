import React, { useState, useEffect } from "react";
import "../style/login.scss";
import FormGroup from "../components/FormGroup";
import { useAuth } from "../hooks/useAuth";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const { user, loading, handleLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await handleLogin({ email, password });
      navigate("/");
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <div className="form-container">
        <h1>Login</h1>
        {error && (
          <div style={{
            color: "#ff6b6b",
            backgroundColor: "rgba(255, 107, 107, 0.1)",
            padding: "0.75rem",
            borderRadius: "4px",
            border: "1px solid #ff6b6b",
            fontSize: "0.9rem",
            textAlign: "center"
          }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}> 
          <FormGroup 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            label="Email" 
            placeholder="Enter your email" 
            type="email"
          />
          <FormGroup 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            label="Password" 
            placeholder="Enter your password" 
            type="password"
          />
          <button className="button" type="submit" disabled={submitting || loading}>
            {submitting ? "Logging in..." : "Login"}
          </button>
          <p>Don't have an account? <Link to="/register">Register here</Link></p>
        </form>
      </div>
    </main>
  );
};

export default Login;
