import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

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
    <div className="flex min-h-screen">
      <div className="hidden flex-1 flex-col items-center justify-center bg-[#0f1f3d] p-10 text-white md:flex">
        <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-[#f97316] text-2xl font-bold">SF</div>
        <h1 className="text-3xl font-bold">Smart Fleet</h1>
        <p>Store Transportation Management System</p>
      </div>

      <div className="grid flex-1 place-items-center bg-[#f4f6fa]">
        <form className="flex w-full max-w-[380px] flex-col rounded-2xl bg-white p-8 shadow-lg" onSubmit={handleSubmit}>
          <h2 className="text-2xl font-bold">Welcome back</h2>
          <p className="mt-1 mb-5 text-gray-500">Sign in to continue</p>

          {error && <div className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700">{error}</div>}

          <label className="mt-3 mb-1.5 text-sm">Email</label>
          <input
            className="rounded-lg border border-gray-300 px-3 py-2.5"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />

          <label className="mt-3 mb-1.5 text-sm">Password</label>
          <input
            className="rounded-lg border border-gray-300 px-3 py-2.5"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <button className="mt-5 cursor-pointer rounded-lg bg-[#f97316] py-3 font-semibold text-white" type="submit">
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}