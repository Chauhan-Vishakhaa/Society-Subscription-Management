"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    const response = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    setLoading(false);

    if (response.ok) {
      localStorage.setItem("token", data.token);

      if (data.user.role === "admin") {
        router.push("/admin/dashboard");
      } else {
        router.push("/resident/dashboard");
      }
    } else {
      alert(data.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white rounded-2xl px-10 py-12 w-full max-w-md shadow-lg">
        <h1 className="text-center text-2xl font-bold mb-2 text-gray-900">
          Welcome Back
        </h1>
        <p className="text-center text-gray-500 text-sm mb-8">
          Access your society portal
        </p>

        <form onSubmit={handleLogin}>
          <div className="mb-5">
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-400"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-gray-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-medium
              ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-700 cursor-pointer"}`}
          >
            {loading ? "Signing in..." : "Log In"}
          </button>
        </form>
      </div>
    </div>
  );
}
