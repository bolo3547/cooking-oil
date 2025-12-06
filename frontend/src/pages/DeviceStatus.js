import React, { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';

const DeviceStatus = () => {
  const [devices, setDevices] = useState([]);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const response = await apiClient.get('/devices');
      setDevices(response.data);
    } catch (error) {
      console.error('DeviceStatus fetchDevices error:', error);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Device Status</h1>
      <table className="w-full bg-white shadow rounded">
        <thead>
          <tr>
            <th className="p-2">Device ID</th>
            <th className="p-2">Name</th>
            <th className="p-2">Status</th>
            <th className="p-2">Last Seen</th>
          </tr>
        </thead>
        <tbody>
          {devices.map(d => (
            <tr key={d.id}>
              <td className="p-2">{d.deviceId}</td>
              <td className="p-2">{d.name}</td>
              <td className="p-2">{d.status}</td>
              <td className="p-2">{d.lastSeen ? new Date(d.lastSeen).toLocaleString() : 'Never'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DeviceStatus;
