"use client";
import { useState, useEffect } from "react";

export default function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubscriptions = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(
          "http://localhost:5000/api/resident/subscriptions",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const data = await res.json();
        setSubscriptions(data);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSubscriptions();
  }, []);

  const downloadReceipt = (record) => {
    const header =
      "Receipt No,Flat Number,Billing Month,Amount Paid,Payment Mode,Transaction Ref,Date Paid";
    const row = [
      record.payment_id,
      record.flat_number,
      new Date(record.billing_month).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
      `₹${record.amount_paid}`,
      record.payment_mode,
      record.transaction_ref || "-",
      new Date(record.paid_at).toLocaleDateString("en-IN"),
    ].join(",");

    const csv = [header, row].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `receipt-${record.flat_number}-${record.payment_id}.csv`;
    link.click();
  };

  if (loading) return <p className="p-10 text-gray-400">Loading...</p>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Subscriptions</h1>
      <p className="text-sm text-gray-400 mb-8">Your monthly billing history</p>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Month
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Flat
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Amount
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Status
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Payment Mode
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {subscriptions.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-10 text-gray-400">
                  No records found
                </td>
              </tr>
            ) : (
              subscriptions.map((record, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-50 hover:bg-gray-50"
                >
                  <td className="px-6 py-4 font-medium text-gray-800">
                    {new Date(record.billing_month).toLocaleDateString(
                      "en-IN",
                      {
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {record.flat_number}
                  </td>

                  <td className="px-6 py-4 text-gray-800 font-medium">
                    ₹{record.amount_due}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium
                      ${
                        record.status === "paid"
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-500"
                      }`}
                    >
                      {record.status.toUpperCase()}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-gray-600 capitalize">
                    {record.payment_mode || "-"}
                  </td>

                  <td className="px-6 py-4">
                    {record.status === "paid" ? (
                      <button
                        onClick={() => downloadReceipt(record)}
                        className="px-3 py-1 text-xs bg-green-50 text-green-600 rounded-lg hover:bg-green-100"
                      >
                        Download Receipt
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
