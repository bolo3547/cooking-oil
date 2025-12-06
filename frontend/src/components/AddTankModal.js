import React, { useState } from 'react';

const initialState = {
  name: '',
  location: '',
  tank_height_cm: '',
  max_capacity_kg: ''
};

const AddTankModal = ({ onClose, onSubmit }) => {
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Tank name is required.';
    if (!form.location.trim()) errs.location = 'Location is required.';
    if (!form.tank_height_cm || isNaN(form.tank_height_cm) || Number(form.tank_height_cm) <= 0) errs.tank_height_cm = 'Valid tank height required.';
    if (!form.max_capacity_kg || isNaN(form.max_capacity_kg) || Number(form.max_capacity_kg) <= 0) errs.max_capacity_kg = 'Valid max capacity required.';
    return errs;
  };

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSubmitting(true);
    const result = await onSubmit({
      name: form.name.trim(),
      location: form.location.trim(),
      tank_height_cm: Number(form.tank_height_cm),
      max_capacity_kg: Number(form.max_capacity_kg)
    });
    setSubmitting(false);
    if (!result.ok) {
      setErrors({ submit: result.message || 'Failed to create tank.' });
    } else {
      setForm(initialState);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full">
        <h2 className="text-xl font-bold text-indigo-700 mb-4">Add New Tank</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Tank Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="e.g. Mtendere Cooking Oil Tank"
            />
            {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Location</label>
            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.location ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="e.g. Mtendere, Lusaka"
            />
            {errors.location && <div className="text-red-500 text-xs mt-1">{errors.location}</div>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Tank Height (cm)</label>
            <input
              name="tank_height_cm"
              value={form.tank_height_cm}
              onChange={handleChange}
              type="number"
              min="1"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.tank_height_cm ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="e.g. 200"
            />
            {errors.tank_height_cm && <div className="text-red-500 text-xs mt-1">{errors.tank_height_cm}</div>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Max Capacity (kg)</label>
            <input
              name="max_capacity_kg"
              value={form.max_capacity_kg}
              onChange={handleChange}
              type="number"
              min="1"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.max_capacity_kg ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="e.g. 500"
            />
            {errors.max_capacity_kg && <div className="text-red-500 text-xs mt-1">{errors.max_capacity_kg}</div>}
          </div>
          {errors.submit && <div className="text-red-500 text-xs mt-2 text-center">{errors.submit}</div>}
          <div className="flex items-center justify-between mt-6">
            <button
              type="button"
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              onClick={onClose}
              disabled={submitting}
            >Cancel</button>
            <button
              type="submit"
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700"
              disabled={submitting}
            >{submitting ? 'Creating...' : 'Create Tank'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTankModal;
