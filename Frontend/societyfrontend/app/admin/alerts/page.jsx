"use client";
import { useState, useEffect } from "react";

export default function Alerts() {
  const [notifications, setNotifications] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:5000/api/admin/notifications", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setNotifications(data);
  };

  // send notification
  const handleSend = async () => {
    if (!title || !body) {
      setMessage("Please fill title and message");
      return;
    }
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:5000/api/admin/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, body }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage("Notification sent ✅");
      setTitle("");
      setBody("");
      fetchNotifications();
    } else {
      setMessage(data.message);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Alerts</h1>
      <p className="text-sm text-gray-400 mb-8">
        Send notifications to all residents
      </p>

      <div className="grid grid-cols-2 gap-8">
        {/* LEFT — Send Form */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-base font-bold text-gray-800 mb-6">
            Send Notification
          </h2>

          <div className="mb-4">
            <label className="block text-sm text-gray-500 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. March Payment Due"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 outline-none"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm text-gray-500 mb-1">Message</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="e.g. Please pay by 10th March"
              rows={4}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 outline-none resize-none"
            />
          </div>

          {message && (
            <p
              className={`text-sm mb-4 ${message.includes("✅") ? "text-green-500" : "text-red-500"}`}
            >
              {message}
            </p>
          )}

          <button
            onClick={handleSend}
            className="w-full py-3 bg-gray-900 text-white rounded-xl text-sm hover:bg-gray-700"
          >
            Send Notification
          </button>
        </div>

        {/* RIGHT — Sent List */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 overflow-y-scroll h-150">
          <h2 className="text-base font-bold text-gray-800 mb-6">
            Sent Notifications
          </h2>

          {notifications.length === 0 ? (
            <p className="text-sm text-gray-800">No notifications sent yet</p>
          ) : (
            <div className="flex flex-col gap-3">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="border border-gray-100 rounded-xl p-4 hover:bg-gray-50"
                >
                  <p className="text-sm font-bold text-gray-800">
                    {notif.title}
                  </p>
                  <p className="text-sm text-gray-800 mt-1">{notif.body}</p>
                  <p className="text-xs text-gray-800 mt-2">
                    {new Date(notif.sent_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}{" "}
                    • {notif.sent_by}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
