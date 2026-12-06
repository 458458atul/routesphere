"use client";
import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", password: "", role: "customer"
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4100";

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await axios.post(`${API_URL}/api/auth/register`, formData);
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => router.push("/"), 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || "Registration failed");
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <form onSubmit={handleRegister} className="bg-white p-8 rounded shadow-md w-96">
        <h1 className="text-2xl font-bold mb-6 text-center">Register for RouteSphere</h1>
        
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        {success && <p className="text-green-500 text-sm mb-4">{success}</p>}
        
        <div className="mb-4 flex gap-2">
          <div className="w-1/2">
            <label className="block text-sm font-medium mb-1">First Name</label>
            <input type="text" onChange={(e) => setFormData({...formData, firstName: e.target.value})} className="w-full border p-2 rounded" required />
          </div>
          <div className="w-1/2">
            <label className="block text-sm font-medium mb-1">Last Name</label>
            <input type="text" onChange={(e) => setFormData({...formData, lastName: e.target.value})} className="w-full border p-2 rounded" required />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Email</label>
          <input type="email" onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full border p-2 rounded" required />
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Password</label>
          <input type="password" onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full border p-2 rounded" required />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-1">Select Role</label>
          <select onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full border p-2 rounded" required>
            <option value="customer">Customer</option>
            <option value="driver">Driver</option>
            <option value="dispatcher">Dispatcher</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700 mb-4">
          Register
        </button>
        
        <p className="text-center text-sm text-gray-600">
          Already have an account? <Link href="/" className="text-blue-500 hover:underline">Login here</Link>
        </p>
      </form>
    </div>
  );
}