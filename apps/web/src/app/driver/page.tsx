"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function DriverDashboard() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4100";

  const fetchShipments = () => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/");

    axios.get(`${API_URL}/api/shipments`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setShipments(res.data.data);
      setLoading(false);
    }).catch(() => router.push("/"));
  };

  useEffect(() => {
    fetchShipments();
  }, [router]);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`${API_URL}/api/shipments/${id}/status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchShipments();
    } catch (error: any) {
      alert(error.response?.data?.error || "Failed to update status");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push("/");
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Driver Task Board</h1>
        <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">Logout</button>
      </div>

      {loading ? <p>Loading tasks...</p> : (
        <div className="grid gap-4">
          {shipments.length === 0 ? <p>No assigned tasks.</p> : shipments.map(s => (
            <div key={s.id} className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-semibold">Tracking: {s.tracking_number}</h2>
                  <p className="text-gray-500">Weight: {s.total_weight_kg} kg</p>
                  <p className="text-sm text-gray-400 mt-2">Status: <span className="font-bold">{s.status.toUpperCase()}</span></p>
                </div>
                <div className="flex gap-2">
                  {s.status === 'assigned' && (
                    <button onClick={() => updateStatus(s.id, 'in_transit')} className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600">
                      Start Transit
                    </button>
                  )}
                  {s.status === 'in_transit' && (
                    <button onClick={() => updateStatus(s.id, 'delivered')} className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600">
                      Mark Delivered
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}