"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          "http://localhost:5000/api/admin/dashboard",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="p-10 text-gray-500">Loading...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800">Society Overview</h1>
      <p className="text-sm text-gray-400 mt-1 mb-6 ">
        Real-time financial and operational metrics
      </p>

      <div className="grid grid-cols-3 gap-5 mb-6 p-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <p className="text-sm text-gray-400">Total Flats</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            {stats?.totalFlats || 0}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <p className="text-sm text-gray-400">Total Collected</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">
            ₹{stats?.totalCollected || 0}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <p className="text-sm text-gray-400">Pending Dues</p>
          <p className="text-2xl font-bold text-orange-400 mt-1">
            ₹{stats?.totalPending || 0}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5 p-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-800 mb-4">
            Collection Trend
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats?.collectionTrend || []}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="total" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-800 mb-4">
            Recent Activity
          </h2>
          <div className="flex flex-col gap-1">
            {stats?.recentActivity?.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    Payment from {item.flat_number}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(item.paid_at).toLocaleDateString()} •{" "}
                    {item.payment_mode}
                  </p>
                </div>
                <span className="text-sm font-semibold text-green-500">
                  +₹{item.amount_paid}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
