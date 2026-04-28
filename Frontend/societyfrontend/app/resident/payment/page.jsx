"use client";
import { useState, useEffect } from "react";

export default function PayNow() {
  const [pendingRecords, setPendingRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [paidRecord, setPaidRecord] = useState(null);

  // ✅ Load Razorpay script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  // ✅ Fetch pending bills
  useEffect(() => {
    const fetchPending = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/resident/payment", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setPendingRecords(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchPending();
  }, []);

  const handlePay = async () => {
    if (!selectedRecord) {
      setMessage("Select a bill first");
      return;
    }

    try {
      // Create order
      const orderRes = await fetch(
        "http://localhost:5000/api/resident/create-order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: selectedRecord.amount_due }),
        },
      );

      const order = await orderRes.json();

      //  Open Razorpay popup
      const options = {
        key: "rzp_test_SUeUli7OmM8Xlf",
        amount: order.amount,
        currency: "INR",
        name: "Society Payment",
        description: "Maintenance Bill",
        order_id: order.id,

        handler: async function (response) {
          const token = localStorage.getItem("token");

          //Save payment in DB
          const res = await fetch(
            "http://localhost:5000/api/resident/payment",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                monthly_record_id: selectedRecord.monthly_record_id,
                payment_mode: "online",
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
              }),
            },
          );

          const data = await res.json();

          if (res.ok) {
            setSuccess(true);

            setPaidRecord({
              ...selectedRecord,
              payment_mode: "online",
              payment: data.payment,
            });

            setPendingRecords((prev) =>
              prev.filter(
                (r) => r.monthly_record_id !== selectedRecord.monthly_record_id,
              ),
            );

            setSelectedRecord(null);
          } else {
            setMessage(data.message);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error(error);
    }
  };

  const downloadReceipt = () => {
    const header = "Receipt No,Flat,Month,Amount,Mode,Date";
    const row = [
      paidRecord.payment?.payment_id || "-",
      paidRecord.flat_number,
      new Date(paidRecord.billing_month).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
      `₹${paidRecord.amount_due}`,
      paidRecord.payment_mode,
      new Date().toLocaleDateString("en-IN"),
    ].join(",");

    const blob = new Blob([header + "\n" + row], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "receipt.csv";
    link.click();
  };

  if (loading) return <p className="p-10">Loading...</p>;

  return (
    <div className="p-8 text-black">
      <h1 className="text-2xl font-bold mb-6">Pay Now</h1>

      {success && paidRecord && (
        <div className="bg-green-100 p-4 mb-6 rounded">
          <p className="font-bold">Payment Successful ✅</p>
          <button
            onClick={downloadReceipt}
            className="mt-2 bg-green-500 text-white px-4 py-2 rounded"
          >
            Download Receipt
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-8">
        {/* LEFT */}
        <div>
          <h2 className="font-bold mb-4">Pending Bills</h2>

          {pendingRecords.length === 0 ? (
            <p className="text-gray-500">No pending bills 🎉</p>
          ) : (
            pendingRecords.map((record) => (
              <div
                key={record.monthly_record_id}
                onClick={() => setSelectedRecord(record)}
                className={`p-4 border mb-2 cursor-pointer rounded ${
                  selectedRecord?.monthly_record_id === record.monthly_record_id
                    ? "bg-green-100 border-green-500"
                    : "bg-white hover:bg-gray-50"
                }`}
              >
                <p className="font-semibold">{record.flat_number}</p>
                <p>₹{record.amount_due}</p>
              </div>
            ))
          )}
        </div>

        {/* RIGHT */}
        <div>
          <h2 className="font-bold mb-4">Payment</h2>

          {selectedRecord ? (
            <div className="bg-gray-100 p-4 rounded mb-4">
              <p className="font-semibold">{selectedRecord.flat_number}</p>
              <p>
                {new Date(selectedRecord.billing_month).toLocaleDateString(
                  "en-IN",
                  {
                    month: "long",
                    year: "numeric",
                  },
                )}
              </p>
              <p className="text-lg font-bold mt-2">
                ₹{selectedRecord.amount_due}
              </p>
            </div>
          ) : (
            <p className="text-gray-500">Select a bill</p>
          )}

          {message && <p className="text-red-500">{message}</p>}

          <button
            onClick={handlePay}
            disabled={!selectedRecord}
            className={`mt-4 px-6 py-2 rounded text-white ${
              selectedRecord
                ? "bg-green-500 hover:bg-green-600"
                : "bg-gray-300 cursor-not-allowed"
            }`}
          >
            {selectedRecord
              ? `Pay ₹${selectedRecord.amount_due}`
              : "Select a bill first"}
          </button>
        </div>
      </div>
    </div>
  );
}
