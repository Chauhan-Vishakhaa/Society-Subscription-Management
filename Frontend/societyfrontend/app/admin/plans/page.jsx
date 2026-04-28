"use client";
import { useEffect, useState } from "react";

export default function Plans() {
  const [price, setPrice] = useState([]);

  const [isOpen, setIsOpen] = useState(false);

  const [selectedPlan, setSelectedPlan] = useState(null);

  const [newPrice, setNewPrice] = useState("");

  useEffect(() => {
    const fetchPlans = async () => {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/admin/plans", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setPrice(data.Flat_Details);
    };
    fetchPlans();
  }, []);

  const handleEditClick = (plan) => {
    setSelectedPlan(plan);
    setNewPrice(plan.monthly_rate);
    setIsOpen(true);
  };

  const handleSave = async () => {
    const token = localStorage.getItem("token");

    await fetch("http://localhost:5000/api/admin/plans/update", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        flat_type_id: selectedPlan.flat_type_id,
        updated_price: newPrice,
      }),
    });

    setPrice(
      price.map((plan) =>
        plan.flat_type_id === selectedPlan.flat_type_id
          ? { ...plan, monthly_rate: newPrice }
          : plan,
      ),
    );

    setIsOpen(false);
  };
  if (price.length === 0) return <p>Loading...</p>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6 text-black">Subscription Plans</h1>

      {/* Cards */}
      <div className="flex gap-6">
        {price.map((plan) => (
          <div
            key={plan.flat_type_id}
            className="border rounded-2xl p-6 w-64 bg-white shadow-sm "
          >
            <h2 className="text-lg font-bold text-black">{plan.flat_type}</h2>
            <p className="text-3xl font-bold text-green-500 my-4">
              ₹{plan.monthly_rate}
            </p>
            <button
              onClick={() => handleEditClick(plan)}
              className="w-full py-2 border rounded-lg text-sm text-black hover:bg-gray-50"
            >
              Edit Rate
            </button>
          </div>
        ))}
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 w-80 text-black">
            <h2 className="text-lg font-bold mb-4">
              Edit {selectedPlan.flat_type} Rate
            </h2>

            <input
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="w-full border rounded-xl px-4 py-3 mb-4 outline-none"
            />

            <div className="flex gap-3">
              <button
                onClick={() => setIsOpen(false)}
                className="flex-1 py-2 border rounded-lg text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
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
