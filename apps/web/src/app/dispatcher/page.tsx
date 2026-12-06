"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function DispatcherDashboard() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [weight, setWeight] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchShipments = () => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/");

    axios.get("http://localhost:4100/api/shipments", {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setShipments(res.data.data);
      setLoading(false);
    }).catch(() => router.push("/"));
  };

  useEffect(() => {
    fetchShipments();
  }, [router]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:4100/api/shipments", {
        trackingNumber,
        customerId,
        totalWeightKg: Number(weight),
        stops: [
          { sequence: 1, address: "Default Origin", latitude: 19.0760, longitude: 72.8777 }
        ]
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert("Shipment created!");
      setTrackingNumber(""); setCustomerId(""); setWeight("");
      fetchShipments();
    } catch (error: any) {
      alert(error.response?.data?.error || "Failed to create");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push("/");
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Dispatcher Dashboard</h1>
        <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">Logout</button>
      </div>

      {/* Create Form */}
      <div className="bg-white p-6 rounded-lg shadow mb-8">
        <h2 className="text-xl font-semibold mb-4">Create New Shipment</h2>
        <form onSubmit={handleCreate} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Tracking No.</label>
            <input type="text" value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} className="w-full border p-2 rounded" required />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-1">Customer ID</label>
            <input type="text" value={customerId} onChange={e => setCustomerId(e.target.value)} className="w-full border p-2 rounded" placeholder="afc1351f..." required />
          </div>
          <div className="w-32">
            <label className="block text-sm font-medium mb-1">Weight (kg)</label>
            <input type="number" value={weight} onChange={e => setWeight(e.target.value)} className="w-full border p-2 rounded" required />
          </div>
          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">Create</button>
        </form>
      </div>

      {/* Shipments List */}
      <div className="grid gap-4">
        {loading ? <p>Loading...</p> : shipments.map(s => (
          <div key={s.id} className="bg-white p-6 rounded-lg shadow flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold">Tracking: {s.tracking_number}</h2>
              <p className="text-gray-500">Customer: {s.customer_name} | Weight: {s.total_weight_kg} kg</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold uppercase ${
              s.status === 'delivered' ? 'bg-green-100 text-green-800' : 
              s.status === 'in_transit' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
            }`}>
              {s.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}