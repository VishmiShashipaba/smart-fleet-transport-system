import React, { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function CreateBooking({ onCancel, onCreate, initialData = null, isEditing = false }) {
  const [formData, setFormData] = useState(initialData || { requester: "", store: "", pickupLocation: "", destination: "", date: "", time: "", vehicle: "", seatsRequired: "", cargoRequiredKg: "" });
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (initialData) setFormData(initialData); }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ MongoDB ekata SAVE karanawa!
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setNotice("");
    const payload = {
      requester: formData.requester,
      store: formData.store, storeName: formData.store,
      pickupLocation: formData.pickupLocation, origin: formData.pickupLocation, from: formData.pickupLocation,
      destination: formData.destination, to: formData.destination,
      route: `${formData.pickupLocation} - ${formData.destination}`,
      date: formData.date, time: formData.time,
      vehicle: formData.vehicle, vehicleId: formData.vehicle,
      seatsRequired: Number(formData.seatsRequired || 1),
      cargoRequiredKg: Number(formData.cargoRequiredKg || 0),
      status: formData.status || "Pending",
    };
    try {
      let res;
      const id = initialData?._id || initialData?.id;
      if (isEditing && id) {
        res = await fetch(`${API}/bookings/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      } else {
        res = await fetch(`${API}/bookings`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      }
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.message || "Save failed");
      setNotice("✅ Booking saved to MongoDB!");
      // Parent ekata thawa kiyanna - List eka refresh karanna
      if (onCreate) onCreate(j.data || payload);
      setTimeout(() => { if (onCancel) onCancel(); }, 600);
    } catch (err) { setNotice("❌ " + err.message); }
    finally { setSaving(false); }
  };

  const inputClass = "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

  return (
    <div className="min-h-screen w-full bg-[#f5f7fa] p-8 max-md:p-4">
      <div className="max-w-5xl mx-auto">
        <p className="mb-3 text-xs tracking-wider text-gray-400">OPERATIONS / BOOKINGS / {isEditing ? "EDIT BOOKING" : "CREATE BOOKING"}</p>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#172d3b]">{isEditing ? "Edit Booking" : "Create New Booking"}</h1>
          <p className="mt-2 text-sm text-gray-500">{isEditing ? "Update the booking details below." : "Enter the booking details to create a new transport request."}</p>
        </div>
        {notice && <p className="px-4 py-3 mb-4 text-sm rounded-lg bg-emerald-50 text-emerald-700">{notice}</p>}
        <form onSubmit={handleSubmit} className="p-8 bg-white border border-gray-100 shadow-sm rounded-2xl max-md:p-5">
          <h2 className="mb-6 text-lg font-bold text-[#172d3b]">Booking Information</h2>
          <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1">
            <div><label className="block mb-2 text-sm font-semibold text-gray-700">Requester Name *</label><input required name="requester" value={formData.requester} onChange={handleChange} placeholder="Enter requester name" className={inputClass} /></div>
            <div><label className="block mb-2 text-sm font-semibold text-gray-700">Store / Branch *</label><input required name="store" value={formData.store} onChange={handleChange} placeholder="Enter store or branch" className={inputClass} /></div>
            <div><label className="block mb-2 text-sm font-semibold text-gray-700">Pickup Location *</label><input required name="pickupLocation" value={formData.pickupLocation} onChange={handleChange} placeholder="Enter pickup location" className={inputClass} /></div>
            <div><label className="block mb-2 text-sm font-semibold text-gray-700">Destination *</label><input required name="destination" value={formData.destination} onChange={handleChange} placeholder="Enter destination" className={inputClass} /></div>
            <div><label className="block mb-2 text-sm font-semibold text-gray-700">Pickup Date *</label><input required type="date" name="date" value={formData.date} onChange={handleChange} className={inputClass} /></div>
            <div><label className="block mb-2 text-sm font-semibold text-gray-700">Pickup Time *</label><input required type="time" name="time" value={formData.time} onChange={handleChange} className={inputClass} /></div>
            <div className="col-span-2 max-md:col-span-1"><label className="block mb-2 text-sm font-semibold text-gray-700">Vehicle (Optional)</label><input name="vehicle" value={formData.vehicle} onChange={handleChange} placeholder="Enter vehicle registration number" className={inputClass} /></div>
            <div><label className="block mb-2 text-sm font-semibold text-gray-700">Seats Required</label><input type="number" min="1" name="seatsRequired" value={formData.seatsRequired} onChange={handleChange} placeholder="e.g. 5" className={inputClass} /></div>
            <div><label className="block mb-2 text-sm font-semibold text-gray-700">Cargo (kg)</label><input type="number" min="0" name="cargoRequiredKg" value={formData.cargoRequiredKg} onChange={handleChange} placeholder="e.g. 100" className={inputClass} /></div>
          </div>
          <div className="flex justify-end gap-3 pt-6 mt-8 border-t border-gray-100 max-sm:flex-col">
            <button type="button" onClick={onCancel} className="px-6 py-3 text-sm font-semibold text-gray-600 transition border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-lg bg-[#123d46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#20545e] disabled:opacity-50">{saving ? "Saving..." : isEditing ? "Update Booking" : "Create Booking"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
