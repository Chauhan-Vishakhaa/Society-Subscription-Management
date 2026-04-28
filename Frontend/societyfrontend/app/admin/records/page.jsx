"use client";
import { useEffect, useState } from "react";

const months = [
  { label: "January", value: "01" },
  { label: "February", value: "02" },
  { label: "March", value: "03" },
];

const years = ["2026"];
const RECORDS_PER_PAGE = 7;

export default function Records() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("01");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        setLoading(true);
        setCurrentPage(1);
        const token = localStorage.getItem("token");
        const billing_month = `${selectedYear}-${selectedMonth}-01`;
        const res = await fetch(
          `http://localhost:5000/api/admin/records?month=${billing_month}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        const data = await res.json();
        setRecords(data);
      } catch (error) {
        console.error("Error fetching records:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecords();
  }, [selectedMonth, selectedYear]);

  // pagination logic
  const totalPages = Math.ceil(records.length / RECORDS_PER_PAGE);
  const startIndex = (currentPage - 1) * RECORDS_PER_PAGE;
  const currentRecords = records.slice(
    startIndex,
    startIndex + RECORDS_PER_PAGE,
  );

  return (
    <div className="p-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Monthly Status</h1>
          <p className="text-sm text-gray-400 mt-1">
            Track payment status for all residents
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
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-700 outline-none"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Flat No
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Resident
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Amount
              </th>
              <th className="text-left px-6 py-4 text-xs text-gray-400 font-medium uppercase">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center py-10 text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center py-10 text-gray-400">
                  No records found for this month
                </td>
              </tr>
            ) : (
              currentRecords.map((record) => (
                <tr
                  key={record.monthly_record_id}
                  className="border-b border-gray-50 hover:bg-gray-50"
                >
                  <td className="px-6 py-5 font-bold text-gray-800">
                    {record.flat_number}
                  </td>
                  <td className="px-6 py-5 text-gray-600">
                    {record.owner_name}
                  </td>
                  <td className="px-6 py-5 text-gray-600">
                    ₹{record.amount_due}
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium
                    ${
                      record.status === "paid"
                        ? "bg-green-100 text-green-600"
                        : "bg-red-100 text-red-500"
                    }`}
                    >
                      {record.status?.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {records.length > 0 && (
        <div className="flex items-center justify-between mt-6">
          <p className="text-sm text-gray-400">
            Showing {startIndex + 1} to{" "}
            {Math.min(startIndex + RECORDS_PER_PAGE, records.length)} of{" "}
            {records.length} records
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
      )}
    </div>
  );
}
