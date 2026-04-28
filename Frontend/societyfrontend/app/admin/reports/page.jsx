"use client";
import { useEffect, useState } from "react";

const months = [
  { label: "January", value: "01" },
  { label: "February", value: "02" },
  { label: "March", value: "03" },
];

export default function reports() {
  const [summary, setSummary] = useState(null);
  const [breakdown, setBreakdown] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("01");

  // fetch report when month changes
  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const billing_month = `2026-${selectedMonth}-01`;

        const res = await fetch(
          `http://localhost:5000/api/admin/reports?month=${billing_month}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const data = await res.json();
        setSummary(data.summary);
        setBreakdown(data.breakdown);
        setPayments(data.payments);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [selectedMonth]);

  // download CSV
  const downloadCSV = () => {
    const header =
      "Flat Number,Owner Name,Amount,Payment Mode,Transaction Ref,Date";
    const rows = payments.map(
      (p) =>
        `${p.flat_number},${p.owner_name},${p.amount_paid},${p.payment_mode},${p.transaction_ref || "-"},${new Date(p.paid_at).toLocaleDateString()}`,
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `report-2026-${selectedMonth}.csv`;
    link.click();
  };

  if (loading) return <p className="p-10 text-gray-400">Loading...</p>;

  return (
    <div className="p-8 ">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
          <p className="text-sm text-gray-400 mt-1">
            Monthly financial reports
          </p>
        </div>
        <div className="flex gap-3">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-700 outline-none"
          >
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label} 2026
              </option>
            ))}
          </select>
          <button
            onClick={downloadCSV}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-700"
          >
            Download CSV
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <p className="text-sm text-gray-400 mb-2">Total Collected</p>
            <p className="text-2xl font-bold text-green-500">
              ₹{summary.total_collected}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <p className="text-sm text-gray-400 mb-2">Total Pending</p>
            <p className="text-2xl font-bold text-red-500">
              ₹{summary.total_pending}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <p className="text-sm text-gray-400 mb-2">Paid Flats</p>
            <p className="text-2xl font-bold text-gray-800">
              {summary.paid_count}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
            <p className="text-sm text-gray-400 mb-2">Pending Flats</p>
            <p className="text-2xl font-bold text-gray-800">
              {summary.pending_count}
            </p>
          </div>
        </div>
      )}

      {/* Payment Mode Breakdown */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-8">
        <h2 className="text-base font-bold text-gray-800 mb-4">
          Payment Mode Breakdown
        </h2>
        <div className="flex gap-6">
          {breakdown.length === 0 ? (
            <p className="text-sm text-gray-400">No data for this month</p>
          ) : (
            breakdown.map((item) => (
              <div
                key={item.payment_mode}
                className="border border-gray-100 rounded-xl p-4 flex-1"
              >
                <p className="text-sm text-gray-400 uppercase mb-1">
                  {item.payment_mode}
                </p>
                <p className="text-2xl font-bold text-gray-800">
                  ₹{item.total}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {item.count} payments
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-y-auto h-80">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Flat No
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Owner
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Amount
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Mode
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Ref
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Date
              </th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-10 text-gray-400">
                  No payments found for this month
                </td>
              </tr>
            ) : (
              payments.map((payment, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-50 hover:bg-gray-50"
                >
                  <td className="px-6 py-4 font-bold text-gray-800">
                    {payment.flat_number}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {payment.owner_name}
                  </td>
                  <td className="px-6 py-4 text-green-500 font-medium">
                    ₹{payment.amount_paid}
                  </td>
                  <td className="px-6 py-4 text-gray-600 capitalize">
                    {payment.payment_mode}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {payment.transaction_ref || "-"}
                  </td>
                  <td className="px-6 py-4 text-gray-600">
                    {new Date(payment.paid_at).toLocaleDateString()}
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
