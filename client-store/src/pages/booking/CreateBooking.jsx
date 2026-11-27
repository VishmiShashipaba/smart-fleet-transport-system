
import React, { useState } from "react";

export default function CreateBooking({
  onCancel,
  onCreate,
  initialData = null,
  isEditing = false,
}) {
  const [formData, setFormData] = useState(
    initialData || {
      requester: "",
      store: "",
      pickupLocation: "",
      destination: "",
      date: "",
      time: "",
      cargoRequiredKg: "",
      vehicle: "",
    }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const cargoWeight = Number(formData.cargoRequiredKg);

    if (!Number.isFinite(cargoWeight) || cargoWeight < 0) {
      alert("Please enter a valid cargo weight.");
      return;
    }

    onCreate({
      ...formData,
      cargoRequiredKg: cargoWeight,
    });
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

  return (
    <div className="min-h-screen w-full bg-[#f5f7fa] p-8 max-md:p-4">
      <div className="mx-auto max-w-5xl">
        <p className="mb-3 text-xs tracking-wider text-gray-400">
          OPERATIONS / BOOKINGS / {isEditing ? "EDIT BOOKING" : "CREATE BOOKING"}
        </p>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#172d3b]">
            {isEditing ? "Edit Booking" : "Create New Booking"}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {isEditing
              ? "Update the booking details below."
              : "Enter the booking details to create a new transport request."}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm max-md:p-5"
        >
          <h2 className="mb-6 text-lg font-bold text-[#172d3b]">
            Booking Information
          </h2>

          <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Requester Name *
              </label>
              <input
                required
                name="requester"
                value={formData.requester}
                onChange={handleChange}
                placeholder="Enter requester name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Store / Branch *
              </label>
              <input
                required
                name="store"
                value={formData.store}
                onChange={handleChange}
                placeholder="Enter store or branch"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Pickup Location *
              </label>
              <input
                required
                name="pickupLocation"
                value={formData.pickupLocation}
                onChange={handleChange}
                placeholder="Enter pickup location"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Destination *
              </label>
              <input
                required
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                placeholder="Enter destination"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Pickup Date *
              </label>
              <input
                required
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Pickup Time *
              </label>
              <input
                required
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {/* CARGO WEIGHT */}
            <div className="col-span-2 max-md:col-span-1">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Cargo Weight (kg) *
              </label>

              <input
                required
                type="number"
                min="0"
                step="0.1"
                name="cargoRequiredKg"
                value={formData.cargoRequiredKg}
                onChange={handleChange}
                placeholder="Enter required cargo weight in kilograms"
                className={inputClass}
              />

              <p className="mt-1 text-xs text-gray-400">
                Enter the total weight of goods that need to be transported.
              </p>
            </div>

            <div className="col-span-2 max-md:col-span-1">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Vehicle (Optional)
              </label>
              <input
                name="vehicle"
                value={formData.vehicle || ""}
                onChange={handleChange}
                placeholder="Enter vehicle registration number"
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-6 max-sm:flex-col">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-[#123d46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#20545e]"
            >
              {isEditing ? "Update Booking" : "Create Booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
