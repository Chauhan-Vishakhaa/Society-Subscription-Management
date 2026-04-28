"use client";
import { useEffect, useState } from "react";

const FLATS_PER_PAGE = 7;

export default function flats() {
  const [flats, setFlats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  // edit popup states
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedFlat, setSelectedFlat] = useState(null);
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");

  // add flat popup states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newFlatNumber, setNewFlatNumber] = useState("");
  const [newFlatTypeId, setNewFlatTypeId] = useState("1");
  const [newOwnerName, setNewOwnerName] = useState("");
  const [newOwnerEmail, setNewOwnerEmail] = useState("");
  const [newOwnerPhone, setNewOwnerPhone] = useState("");
  const [addMessage, setAddMessage] = useState("");

  useEffect(() => {
    fetchFlats();
  }, []);

  const fetchFlats = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/admin/flats", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setFlats(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // edit button clicked
  const handleEditClick = (flat) => {
    setSelectedFlat(flat);
    setOwnerName(flat.owner_name);
    setOwnerEmail(flat.owner_email);
    setOwnerPhone(flat.owner_phone);
    setIsEditOpen(true);
  };

  // edit save clicked
  const handleEditSave = async () => {
    try {
      const token = localStorage.getItem("token");
      await fetch("http://localhost:5000/api/admin/flats/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          flat_id: selectedFlat.flat_id,
          owner_name: ownerName,
          owner_email: ownerEmail,
          owner_phone: ownerPhone,
        }),
      });

      setFlats(
        flats.map((flat) =>
          flat.flat_id === selectedFlat.flat_id
            ? {
                ...flat,
                owner_name: ownerName,
                owner_email: ownerEmail,
                owner_phone: ownerPhone,
              }
            : flat,
        ),
      );

      setIsEditOpen(false);
    } catch (error) {
      console.error("Error updating flat:", error);
    }
  };

  const handleDelete = async (flat_id) => {
    const confirm = window.confirm(
      "Are you sure you want to delete this flat?",
    );
    if (!confirm) return;

    try {
      const token = localStorage.getItem("token");
      await fetch("http://localhost:5000/api/admin/flats/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ flat_id }),
      });

      setFlats(flats.filter((flat) => flat.flat_id !== flat_id));
    } catch (error) {
      console.error("Error deleting flat:", error);
    }
  };

  // add flat save clicked
  const handleAddSave = async () => {
    try {
      if (!newFlatNumber || !newOwnerName || !newOwnerEmail) {
        setAddMessage("Please fill all required fields");
        return;
      }

      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/admin/flats/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          flat_number: newFlatNumber,
          flat_type_id: Number(newFlatTypeId),
          owner_name: newOwnerName,
          owner_email: newOwnerEmail,
          owner_phone: newOwnerPhone,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        fetchFlats();

        // reset form
        setNewFlatNumber("");
        setNewFlatTypeId("1");
        setNewOwnerName("");
        setNewOwnerEmail("");
        setNewOwnerPhone("");
        setAddMessage("");
        setIsAddOpen(false);
      } else {
        setAddMessage(data.message);
      }
    } catch (error) {
      console.error("Error adding flat:", error);
    }
  };

  // pagination logic
  if (loading) return <p className="p-10 text-gray-400">Loading...</p>;
  const totalPages = Math.ceil(flats.length / FLATS_PER_PAGE);
  const startIndex = (currentPage - 1) * FLATS_PER_PAGE;
  const currentFlats = flats.slice(startIndex, startIndex + FLATS_PER_PAGE);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Flats</h1>
          <p className="text-sm text-gray-400 mt-1">
            All active flats in the society
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-700"
        >
          + Add Flat
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-4 text-gray-500 font-medium">
                Flat Number
              </th>
              <th className="text-left px-6 py-4 text-gray-500 font-medium">
                Flat Type
              </th>
              <th className="text-left px-6 py-4 text-gray-500 font-medium">
                Owner Name
              </th>
              <th className="text-left px-6 py-4 text-gray-500 font-medium">
                Email
              </th>
              <th className="text-left px-6 py-4 text-gray-500 font-medium">
                Phone
              </th>
              <th className="text-left px-6 py-4 text-gray-500 font-medium">
                Monthly Rate
              </th>
              <th className="text-left px-6 py-4 text-gray-500 font-medium">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {currentFlats.map((flat) => (
              <tr
                key={flat.flat_id}
                className="border-b border-gray-50 hover:bg-gray-50"
              >
                <td className="px-6 py-4 font-medium text-gray-800">
                  {flat.flat_number}
                </td>
                <td className="px-6 py-4 text-gray-600">{flat.flat_type}</td>
                <td className="px-6 py-4 text-gray-600">{flat.owner_name}</td>
                <td className="px-6 py-4 text-gray-600">{flat.owner_email}</td>
                <td className="px-6 py-4 text-gray-600">{flat.owner_phone}</td>
                <td className="px-6 py-4 text-green-500 font-medium">
                  ₹{flat.monthly_rate}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditClick(flat)}
                      className="px-3 py-1 text-xs bg-blue-50 text-green-600 rounded-lg hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(flat.flat_id)}
                      className="px-3 py-1 text-xs bg-red-50 text-red-500 rounded-lg hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-6">
        <p className="text-sm text-gray-400">
          Showing {startIndex + 1} to{" "}
          {Math.min(startIndex + FLATS_PER_PAGE, flats.length)} of{" "}
          {flats.length} flats
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-4 py-2 text-sm border rounded-lg
                ${
                  currentPage === page
                    ? "bg-gray-900 text-white border-gray-900"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>

      {/* Edit Popup */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 w-96">
            <h2 className="text-lg font-bold text-gray-800 mb-6">
              Edit Flat — {selectedFlat.flat_number}
            </h2>
            <div className="mb-4">
              <label className="block text-sm text-gray-500 mb-1">
                Owner Name
              </label>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none text-gray-800"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm text-gray-500 mb-1">Email</label>
              <input
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none text-gray-800"
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm text-gray-500 mb-1">Phone</label>
              <input
                type="text"
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none text-gray-800"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setIsEditOpen(false)}
                className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleEditSave}
                className="flex-1 py-2 bg-gray-900 text-white rounded-lg text-sm"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Flat Popup */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 w-96">
            <h2 className="text-lg font-bold text-gray-800 mb-6">
              Add New Flat
            </h2>

            {/* Flat Number */}
            <div className="mb-4">
              <label className="block text-sm text-gray-500 mb-1">
                Flat Number
              </label>
              <input
                type="text"
                value={newFlatNumber}
                onChange={(e) => setNewFlatNumber(e.target.value)}
                placeholder="e.g. E-101"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none text-gray-800"
              />
            </div>

            {/* Flat Type */}
            <div className="mb-4">
              <label className="block text-sm text-gray-500 mb-1">
                Flat Type
              </label>
              <select
                value={newFlatTypeId}
                onChange={(e) => setNewFlatTypeId(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none text-gray-800"
              >
                <option value="1">1BHK</option>
                <option value="2">2BHK</option>
                <option value="3">3BHK</option>
              </select>
            </div>

            {/* Owner Name */}
            <div className="mb-4">
              <label className="block text-sm text-gray-500 mb-1">
                Owner Name
              </label>
              <input
                type="text"
                value={newOwnerName}
                onChange={(e) => setNewOwnerName(e.target.value)}
                placeholder="Enter owner name"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none text-gray-800"
              />
            </div>

            {/* Owner Email */}
            <div className="mb-4">
              <label className="block text-sm text-gray-500 mb-1">
                Owner Email
              </label>
              <input
                type="email"
                value={newOwnerEmail}
                onChange={(e) => setNewOwnerEmail(e.target.value)}
                placeholder="Enter owner email"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none text-gray-800"
              />
            </div>

            {/* Owner Phone */}
            <div className="mb-4">
              <label className="block text-sm text-gray-500 mb-1">
                Owner Phone
              </label>
              <input
                type="text"
                value={newOwnerPhone}
                onChange={(e) => setNewOwnerPhone(e.target.value)}
                placeholder="Enter owner phone"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none text-gray-800"
              />
            </div>

            {/* Error message */}
            {addMessage && (
              <p className="text-sm text-red-500 mb-4">{addMessage}</p>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setIsAddOpen(false);
                  setAddMessage("");
                }}
                className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleAddSave}
                className="flex-1 py-2 bg-gray-900 text-white rounded-lg text-sm"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
