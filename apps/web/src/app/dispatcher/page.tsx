"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function DispatcherDashboard() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  
  const [customerId, setCustomerId] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [weight, setWeight] = useState("");
  const [loading, setLoading] = useState(true);

  // Assign states
  const [selectedShipment, setSelectedShipment] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [selectedDriver, setSelectedDriver] = useState("");

  const router = useRouter();

  const fetchData = () => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/");

    const headers = { Authorization: `Bearer ${token}` };

    Promise.all([
      axios.get("http://localhost:4100/api/shipments", { headers }),
      axios.get("http://localhost:4100/api/fleet/vehicles", { headers }),
      axios.get("http://localhost:4100/api/fleet/drivers", { headers })
    ]).then(([shipRes, vehRes, drvRes]) => {
      setShipments(shipRes.data.data);
      setVehicles(vehRes.data.data);
      setDrivers(drvRes.data.data);
      setLoading(false);
    }).catch(() => router.push("/"));
  };

  useEffect(() => {
    fetchData();
  }, [router]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.post("http://localhost:4100/api/shipments", {
        trackingNumber, customerId, totalWeightKg: Number(weight),
        stops: [{ sequence: 1, address: "Default Origin", latitude: 19.0760, longitude: 72.8777 }]
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      alert("Shipment created!");
      setTrackingNumber(""); setCustomerId(""); setWeight("");
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || "Failed to create");
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipment || !selectedVehicle || !selectedDriver) return;
    try {
      const token = localStorage.getItem("token");
      await axios.patch(`http://localhost:4100/api/shipments/${selectedShipment}/assign`, 
        { vehicleId: selectedVehicle, driverId: selectedDriver },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Shipment Assigned!");
      fetchData(); // refresh list
    } catch (error: any) {
      alert(error.response?.data?.error || "Failed to assign");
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

      <div className="grid grid-cols-2 gap-6 mb-8">
        {/* Create Form */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Create Shipment</h2>
          <form onSubmit={handleCreate} className="flex flex-col gap-3">
            <input type="text" placeholder="Tracking No." value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} className="border p-2 rounded" required />
            <input type="text" placeholder="Customer ID" value={customerId} onChange={e => setCustomerId(e.target.value)} className="border p-2 rounded" required />
            <input type="number" placeholder="Weight (kg)" value={weight} onChange={e => setWeight(e.target.value)} className="border p-2 rounded" required />
            <button type="submit" className="bg-blue-600 text-white p-2 rounded">Create</button>
          </form>
        </div>

        {/* Assign Form */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Assign Shipment</h2>
          <form onSubmit={handleAssign} className="flex flex-col gap-3">
            <select onChange={e => setSelectedShipment(e.target.value)} className="border p-2 rounded" required>
              <option value="">Select Shipment</option>
              {shipments.filter(s => s.status === 'pending').map(s => (
                <option key={s.id} value={s.id}>{s.tracking_number}</option>
              ))}
            </select>

            <select onChange={e => setSelectedVehicle(e.target.value)} className="border p-2 rounded" required>
              <option value="">Select Vehicle</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.license_plate} ({v.make})</option>
              ))}
            </select>

            <select onChange={e => setSelectedDriver(e.target.value)} className="border p-2 rounded" required>
              <option value="">Select Driver</option>
              {drivers.map(d => (
                <option key={d.id} value={d.id}>{d.first_name} {d.last_name}</option>
              ))}
            </select>
            
            <button type="submit" className="bg-green-600 text-white p-2 rounded">Assign</button>
          </form>
        </div>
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