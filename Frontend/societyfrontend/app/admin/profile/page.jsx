"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          "http://localhost:5000/api/admin/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const data = await response.json();
        setUser(data.userDetails);
        setName(data.userDetails.name);
        setPhone(data.userDetails.phone);
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };
    fetchProfile();
  }, []);

  if (!user) return <p>Loading...</p>;

  function handleLogout() {
    localStorage.removeItem("token");
    router.push("/login");
  }

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/admin/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, phone }),
      });

      const data = await res.json();

      if (res.ok) {
        setUser(data.profile);
        setMessage("Profile updated ✅");
        setIsEditing(false);
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen text-black flex-col">
      <div className="flex flex-col items-center gap-4 border border-gray-300 rounded-xl p-10 bg-white shadow-md w-150">
        <div className="w-20 h-20 flex items-center justify-center rounded-full bg-green-400 text-white text-2xl font-bold">
          {user?.email?.charAt(0).toUpperCase()}
        </div>

        <div className="flex gap-3 flex-col w-full">
          <h1 className="text-2xl font-bold text-center">My Profile</h1>

          {message && (
            <p
              className={`text-sm text-center ${message.includes("✅") ? "text-green-500" : "text-red-500"}`}
            >
              {message}
            </p>
          )}

          {!isEditing ? (
            <>
              <div className="p-2 text-base border border-gray-200 rounded-xl bg-gray-50">
                Name: {user.name}
              </div>
              <div className="p-2 text-base border border-gray-200 rounded-xl bg-gray-50">
                Email: {user.email}
              </div>
              <div className="p-2 text-base border border-gray-200 rounded-xl bg-gray-50">
                Phone: {user.phone}
              </div>
              <div className="p-2 text-base border border-gray-200 rounded-xl bg-gray-50">
                Role: {user.role}
              </div>
            </>
          ) : (
            // Edit
            <>
              <div>
                <label className="text-sm text-gray-500">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 border border-gray-200 rounded-xl bg-gray-50 mt-1"
                />
              </div>
              <div className="p-2 text-base border border-gray-200 rounded-xl bg-gray-50">
                Email: {user.email}
              </div>
              <div>
                <label className="text-sm text-gray-500">Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2 border border-gray-200 rounded-xl bg-gray-50 mt-1"
                />
              </div>
              <div className="p-2 text-base border border-gray-200 rounded-xl bg-gray-50">
                Role: {user.role}
              </div>
            </>
          )}

          <button
            onClick={handleLogout}
            className="mt-2 py-3 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-700"
          >
            Logout
          </button>

          {isEditing ? (
            <div className="flex gap-3">
              <button
                onClick={() => setIsEditing(false)}
                className="flex-1 py-3 border border-gray-200 rounded-lg text-sm text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="flex-1 py-3 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600"
              >
                Save
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="mt-2 py-3 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-700"
            >
              Update Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
