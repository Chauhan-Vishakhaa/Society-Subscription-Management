"use client";
import { useEffect, useState } from "react";

const months = [
  { label: "January", value: "01" },
  { label: "February", value: "02" },
  { label: "March", value: "03" },
];

export default function Payments() {
  const [flats, setFlats] = useState([]);
  const [loading, setLoading] = useState(true);

  // form states
  const [selectedFlat, setSelectedFlat] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("01");
  const [paymentMode, setPaymentMode] = useState("cash");
  const [transactionRef, setTransactionRef] = useState("");
  const [message, setMessage] = useState("");

  // fetch flats when page loads
  useEffect(() => {
    const fetchFlats = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/admin/flats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setFlats(data);
      } catch (error) {
        console.error("Error fetching flats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFlats();
  }, []);

  // submit payment
  const handleSubmit = async () => {
    if (!selectedFlat) {
      setMessage("Please select a flat");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/admin/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          flat_id: Number(selectedFlat), // ← convert to number
          billing_month: `2026-${selectedMonth}-01`,
          payment_mode: paymentMode,
          transaction_ref: transactionRef || null,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Payment recorded successfully ✅");
        // reset form
        setSelectedFlat("");
        setSelectedMonth("01");
        setPaymentMode("cash");
        setTransactionRef("");
      } else {
        setMessage(data.message); // error from backend
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  if (loading) return <p className="p-10 text-gray-400">Loading...</p>;

  return (
    <div className="flex  justify-center overflow-hidden bg-gray-50 pt-20">
      {/* Form Card */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 w-full max-w-lg ">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Payment Entry</h1>
        <p className="text-sm text-gray-400 mb-8">
          Record manual payments from residents
        </p>

        {/* Select Flat */}
        <div className="mb-4">
          <label className="block text-sm text-gray-500 mb-1">
            Select Flat
          </label>
          <select
            value={selectedFlat}
            onChange={(e) => setSelectedFlat(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 outline-none"
          >
            <option value="">-- Select Flat --</option>
            {flats.map((flat) => (
              <option key={flat.flat_id} value={flat.flat_id}>
                {flat.flat_number} — {flat.owner_name}
              </option>
            ))}
          </select>
        </div>

        {/* Select Month */}
        <div className="mb-4">
          <label className="block text-sm text-gray-500 mb-1">
            Billing Month
          </label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 outline-none"
          >
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label} 2026
              </option>
            ))}
          </select>
        </div>

        {/* Payment Mode */}
        <div className="mb-4">
          <label className="block text-sm text-gray-500 mb-1">
            Payment Mode
          </label>
          <select
            value={paymentMode}
            onChange={(e) => setPaymentMode(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 outline-none"
          >
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="online">Online</option>
          </select>
        </div>

        {/* Transaction Ref */}
        <div className="mb-6">
          <label className="block text-sm text-gray-500 mb-1">
            Transaction Reference{" "}
            <span className="text-gray-300">(optional)</span>
          </label>
          <input
            type="text"
            value={transactionRef}
            onChange={(e) => setTransactionRef(e.target.value)}
            placeholder="e.g. UPI123456"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 outline-none"
          />
        </div>

        {/* Message */}
        {message && (
          <p
            className={`text-sm mb-4 ${message.includes("✅") ? "text-green-500" : "text-red-500"}`}
          >
            {message}
          </p>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          className="w-full py-3 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-700"
        >
          Record Payment
        </button>
      </div>
    </div>
  );
}
