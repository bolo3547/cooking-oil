import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import AddTankModal from '../components/AddTankModal';
import { postDevice } from '../utils/api';

const Devices = () => {
  const { user } = useAuth();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [successData, setSuccessData] = useState(null);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchDevices();
    }
  }, [user]);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.REACT_APP_API_BASE_URL}/devices`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      setDevices(Array.isArray(data.devices) ? data.devices : []);
    } catch (err) {
      setDevices([]);
    }
    setLoading(false);
  };

  const handleAddTank = async (formData) => {
    const result = await postDevice(formData);
    if (result.ok && result.device) {
      setDevices(prev => [...prev, result.device]);
      setSuccessData(result.device);
      setShowModal(false);
    }
    return result;
  };

  if (user?.role !== 'admin') {
    return (
      <div className="p-8 text-center text-red-600 font-bold text-xl">Access Denied: Admins Only</div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-indigo-900">Devices</h1>
        <button
          className="bg-gradient-to-r from-indigo-500 to-blue-500 text-white px-6 py-3 rounded-lg shadow-lg font-semibold hover:scale-105 transition-all"
          onClick={() => setShowModal(true)}
        >
          + Add New Tank
        </button>
      </div>
      <div className="bg-white rounded-xl shadow-lg p-6">
        {loading ? (
          <div className="text-center py-8 text-indigo-500 font-bold">Loading devices...</div>
        ) : devices.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No devices found.</div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-indigo-100">
                <th className="py-2 px-4">Name</th>
                <th className="py-2 px-4">Location</th>
                <th className="py-2 px-4">Device ID</th>
                <th className="py-2 px-4">Status</th>
                <th className="py-2 px-4">Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {devices.map(device => (
                <tr key={device.deviceId} className="border-b hover:bg-indigo-50">
                  <td className="py-2 px-4 font-semibold">{device.name}</td>
                  <td className="py-2 px-4">{device.location}</td>
                  <td className="py-2 px-4 text-indigo-700 font-mono">{device.deviceId}</td>
                  <td className="py-2 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${device.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>{device.status}</span>
                  </td>
                  <td className="py-2 px-4">{device.lastSeen ? new Date(device.lastSeen).toLocaleString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {showModal && (
        <AddTankModal
          onClose={() => setShowModal(false)}
          onSubmit={handleAddTank}
        />
      )}
      {successData && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-xl shadow-2xl p-8 max-w-lg w-full text-center">
            <h2 className="text-2xl font-bold text-green-700 mb-4">Tank created successfully!</h2>
            <div className="mb-4 text-left">
              <div className="font-mono text-sm bg-gray-100 rounded p-3 mb-2">
                <span className="font-bold">Device ID:</span> {successData.deviceId}<br />
                <span className="font-bold">Device Token:</span> {successData.deviceToken}<br />
              </div>
              <div className="bg-gray-50 rounded p-3 text-xs font-mono mb-2 text-left">
                <span className="font-bold">ESP32 Firmware Config:</span>
                <pre className="whitespace-pre-wrap text-left mt-2" id="firmware-config">
{`const char* DEVICE_ID = "${successData.deviceId}";
const char* DEVICE_TOKEN = "${successData.deviceToken}";
const char* LOCATION = "${successData.location}";
const float TANK_HEIGHT_CM = ${successData.tank_height_cm}.0;
const float MAX_KG = ${successData.max_capacity_kg}.0;`}
                </pre>
                <button
                  className="mt-2 px-4 py-2 bg-indigo-500 text-white rounded hover:bg-indigo-700 font-semibold"
                  onClick={() => {
                    const text = document.getElementById('firmware-config').innerText;
                    navigator.clipboard.writeText(text);
                  }}
                >Copy to clipboard</button>
              </div>
            </div>
            <button
              className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
              onClick={() => setSuccessData(null)}
            >Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Devices;
