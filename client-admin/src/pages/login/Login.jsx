
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    const result = await login(email, password);

    setLoading(false);

    if (result.success) {
      navigate("/admin", { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="login-page">
      <Link to="/" className="login-home-link">
        ← Back to Home
      </Link>

      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-logo">SF</div>

        <p className="login-welcome">SMART FLEET MANAGEMENT</p>

        <h1>Welcome Back</h1>

        <p className="login-subtitle">
          Sign in to access the Admin Dashboard.
        </p>

        {error && (
          <div className="login-message login-error">{error}</div>
        )}

        <div className="login-field">
          <label htmlFor="email">Admin Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter admin email"
            autoComplete="username"
            required
          />
        </div>

        <div className="login-field">
          <label htmlFor="password">Password</label>

          <div className="login-password-wrap">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="login-show-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="login-submit"
          disabled={loading}
        >
          {loading ? "Signing In..." : "Sign In"}
          <span>→</span>
        </button>

        <p className="login-footer">
          Authorized administrators only.
        </p>
      </form>

      <p className="login-footer">
        © {new Date().getFullYear()} Smart Fleet and Store Management System
      </p>
    </div>
  );
}
