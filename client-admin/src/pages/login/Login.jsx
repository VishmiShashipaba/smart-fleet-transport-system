
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./login.css";

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!username.trim() || !password) {
      setError("Please enter your username and password.");
      return;
    }

    if (isSignup) {
      if (password.length < 6) {
        setError("Password must contain at least 6 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      const result = register(username, password);

      if (result.success) {
        setSuccess("Account created successfully. You can now sign in.");
        setIsSignup(false);
        setPassword("");
        setConfirmPassword("");
      } else {
        setError(result.message);
      }

      return;
    }

    if (login(username, password)) {
      navigate("/admin", { replace: true });
    } else {
      setError("Invalid username or password.");
    }
  };

  const switchMode = () => {
    setIsSignup(!isSignup);
    setUsername("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setSuccess("");
  };

  return (
    <div className="login-page">
      <Link to="/" className="login-home-link">
        ← Back to Home
      </Link>

      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-logo">SF</div>

        <p className="login-welcome">SMART FLEET MANAGEMENT</p>

        <h1>{isSignup ? "Create Account" : "Welcome Back"}</h1>

        <p className="login-subtitle">
          {isSignup
            ? "Create your account to get started."
            : "Sign in to access your dashboard."}
        </p>

        {error && <div className="login-message login-error">{error}</div>}

        {success && (
          <div className="login-message login-success">{success}</div>
        )}

        <div className="login-field">
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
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
              autoComplete={isSignup ? "new-password" : "current-password"}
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

        {isSignup && (
          <div className="login-field">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
            />
          </div>
        )}

        <button type="submit" className="login-submit">
          {isSignup ? "Create Account" : "Sign In"}
          <span>→</span>
        </button>

        <div className="login-switch">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <button type="button" onClick={switchMode}>
                Sign In
              </button>
            </>
          ) : (
            <>
              Don't have an account?{" "}
              <button type="button" onClick={switchMode}>
                Sign Up
              </button>
            </>
          )}
        </div>

        {!isSignup && (
          <p className="login-demo">
            Demo Admin: <strong>admin</strong> / <strong>admin123</strong>
          </p>
        )}
      </form>

      <p className="login-footer">
        © {new Date().getFullYear()} Smart Fleet and Store Management System
      </p>
    </div>
  );
}
