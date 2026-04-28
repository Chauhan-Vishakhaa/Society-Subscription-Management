"use client";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const [adminName, setAdminName] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/admin/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setAdminName(data.userDetails.name);
    };
    fetchProfile();
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    router.push("/login");
  }

  const navItems = [
    { label: "Dashboard", path: "/admin/dashboard" },
    { label: "Flats", path: "/admin/flats" },
    { label: "Plans", path: "/admin/plans" },
    { label: "Records", path: "/admin/records" },
    { label: "Payments", path: "/admin/payments" },
    { label: "Reports", path: "/admin/reports" },
    { label: "Alerts", path: "/admin/alerts" },
    { label: "Profile", path: "/admin/profile" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 overflow-hidden">
      <div className="bg-white border-b border-gray-200 px-8 py-8 flex items-center justify-between text-green-600">
        <div className="text-2xl font-bold text-gray-800">
          Welcome, <span className="text-green-600 ">{adminName}</span>
        </div>

        <nav className="flex items-center gap-6">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => router.push(item.path)}
              className={`text-l font-medium transition
                ${
                  pathname === item.path
                    ? "text-green-600"
                    : "text-gray-500 hover:text-green-600"
                }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          className="text-l text-red-500 hover:text-red-600"
        >
          Logout
        </button>
      </div>

      {/* page content */}
      <div style={{ height: "calc(100vh - 88px)" }}>{children}</div>
    </div>
  );
}
