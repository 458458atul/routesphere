"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function CustomerDashboard() {
  const [shipments, setShipments] = useState<any[]>([]);
  const router = useRouter();
  
  // Live URL ke liye environment variable
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4100";

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/");

    axios.get(`${API_URL}/api/shipments`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setShipments(res.data.data);
    }).catch((err) => {
      // Sirf tabhi logout karo jab token invalid ho (401 Unauthorized)
      if (err.response?.status === 401) {
        localStorage.clear();
        router.push("/");
      } else {
        console.error("Failed to fetch shipments:", err);
      }
    });
  }, [router, API_URL]);

  const handleLogout = () => {
    localStorage.clear();
    router.push("/");
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">My Shipments</h1>
        <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">Logout</button>
      </div>

      <div className="grid gap-4">
        {shipments.length === 0 ? (
          <p>No shipments found.</p>
        ) : (
          shipments.map(s => (
            <div key={s.id} className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-semibold">Tracking: {s.tracking_number}</h2>
                  <p className="text-gray-500">Weight: {s.total_weight_kg} kg</p>
                </div>
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold uppercase">
                  {s.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}