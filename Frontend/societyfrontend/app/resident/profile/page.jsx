"use client";
import { useState, useEffect } from "react";

export default function profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // fetch profile when page loads
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/resident/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setUser(data); // your backend returns profile directly
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) return <p className="p-10 text-gray-400">Loading...</p>;
  if (!user) return <p className="p-10 text-gray-400">No profile found</p>;

  return (
    <div className="p-30 flex justify-center items-start ">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-8 w-full max-w-xl ">
        <div className="h-20 bg-linear-to-r from-green-500 to-green-400 rounded-xl mb-0 -mx-8 -mt-8 rounded-t-2xl" />

        <div className="flex justify-center -mt-10 mb-6">
          <div className="w-20 h-20 rounded-full bg-white border-4 border-white shadow-md flex items-center justify-center text-2xl font-bold text-green-500">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </div>

        <h2 className="text-center text-xl font-bold text-gray-800 mb-1">
          {user.name}
        </h2>
        <p className="text-center text-sm text-gray-400 mb-6 capitalize">
          {user.role}
        </p>

        <div className="border-t border-gray-100 mb-6" />

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
            <p className="text-xs text-gray-800 uppercase font-medium">Email</p>
            <p className="text-sm text-gray-800 font-medium">{user.email}</p>
          </div>

          <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
            <p className="text-xs text-gray-800 uppercase font-medium">Phone</p>
            <p className="text-sm text-gray-800 font-medium">
              {user.phone || "N/A"}
            </p>
          </div>

          <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3">
            <p className="text-xs text-gray-800 uppercase font-medium">Role</p>
            <span className="bg-green-100 text-green-700 text-xs font-medium px-3 py-1 rounded-full capitalize">
              {user.role}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
