"use client";
import { useState, useEffect } from "react";

export default function Dashboard() {
  const [status, setStatus] = useState([]);
  const [amountPending, setAmountPending] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("token");

        const [dashRes, notifRes] = await Promise.all([
          fetch("http://localhost:5000/api/resident/dashboard", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:5000/api/resident/notifications", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const dashData = await dashRes.json();
        const notifData = await notifRes.json();

        setStatus(dashData.FlatDetails);
        setAmountPending(dashData.amount_pending);
        setNotifications(notifData);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <p className="p-10 text-gray-400">Loading...</p>;
  if (status.length === 0)
    return <p className="p-10 text-gray-400">No data found</p>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Dashboard</h1>
      <p className="text-sm text-gray-400 mb-8">Your subscription status</p>

      <div className="flex gap-6 mb-8">
        <div className="bg-green-600 border border-gray-100 rounded-2xl p-6 shadow-sm flex-1 text-white font-bold">
          <p className="text-sm text-white font-bold mb-3">Current Status</p>
          <p className="text-white font-bold uppercase">{status[0].status}</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex-1">
          <p className="text-sm text-gray-400 mb-2">Amount Pending</p>
          <p
            className={`text-3xl font-bold ${amountPending > 0 ? "text-red-500" : "text-green-500"}`}
          >
            ₹{amountPending}
          </p>
        </div>
      </div>

      {/* Flat Details + Notifications side by side */}
      <div className="grid grid-cols-2 gap-6">
        {/* LEFT — Flat Details */}
        <div>
          <h2 className="text-base font-bold text-gray-800 mb-4">
            Flat Details
          </h2>
          <div className="flex flex-col gap-4">
            {status.map((record, index) => (
              <div
                key={index}
                className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold text-gray-800">
                      {record.flat_number}
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      {record.flat_type} • ₹{record.monthly_rate}/month
                    </p>
                    <p className="text-sm text-gray-800 mt-2">
                      Billing Month:{" "}
                      {new Date(record.billing_month).toLocaleDateString(
                        "en-IN",
                        {
                          month: "long",
                          year: "numeric",
                        },
                      )}
                    </p>
                    <p className="text-sm text-gray-800 font-medium mt-1">
                      Amount Due: ₹{record.amount_due}
                    </p>
                    <p className="text-sm text-gray-800 mt-1">
                      Next Billing: ₹{record.monthly_rate} due on{" "}
                      {new Date(
                        new Date(record.billing_month).setMonth(
                          new Date(record.billing_month).getMonth() + 1,
                        ),
                      ).toLocaleDateString("en-IN", {
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-medium
                    ${
                      record.status === "paid"
                        ? "bg-green-100 text-green-600"
                        : "bg-red-100 text-red-500"
                    }`}
                  >
                    {record.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — Notifications */}
        <div>
          <h2 className="text-base font-bold text-gray-800 mb-4">
            🔔Notifications
          </h2>
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-y-scroll h-100">
            {notifications.length === 0 ? (
              <p className="text-sm text-gray-400 p-6">No notifications yet</p>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="p-5 border-b border-gray-50 last:border-0 hover:bg-gray-300 "
                >
                  <p className="text-sm font-bold text-gray-800">
                    {notif.title}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">{notif.body}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(notif.sent_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
