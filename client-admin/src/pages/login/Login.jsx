import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return setError("Email and password are required");
    if (login(email, password)) navigate("/");
    else setError("Invalid email or password");
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="logo-badge">SF</div>
        <h1>Smart Fleet</h1>
        <p>Store Transportation Management System</p>
      </div>

      <div className="login-right">
        <form className="login-card" onSubmit={handleSubmit}>
          <h2>Welcome back</h2>
          <p className="sub">Sign in to continue</p>

          {error && <div className="error">{error}</div>}

          <label>Email</label>
          <input type="email" value={email}
                 onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />

          <label>Password</label>
          <input type="password" value={password}
                 onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />

          <button type="submit">Sign in</button>
        </form>
      </div>
    </div>
  );
}