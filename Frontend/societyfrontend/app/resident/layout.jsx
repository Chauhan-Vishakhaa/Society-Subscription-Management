"use client";
import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";

export default function ResidentLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [residentName, setResidentName] = useState("");

  // fetch resident name when layout loads
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/resident/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setResidentName(data.name); // ← direct because you return profile directly
      } catch (error) {
        console.error("Error:", error);
      }
    };
    fetchProfile();
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    router.push("/login");
  }

  const navItems = [
    { label: "Dashboard", path: "/resident/dashboard" },
    { label: "Subscriptions", path: "/resident/subscriptions" },
    { label: "Payment", path: "/resident/payment" },
    { label: "Profile", path: "/resident/profile" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between">
        <div className="text-2xl font-bold text-gray-800">
          Welcome,{" "}
          <span className="text-green-600 uppercase">{residentName}</span>
        </div>

        <nav className="flex items-center gap-8">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => router.push(item.path)}
              className={`text-base font-medium transition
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
          className="text-base text-red-500 hover:text-red-600"
        >
          Logout
        </button>
      </div>

      {/* PAGE CONTENT */}
      <div>{children}</div>
    </div>
  );
}
