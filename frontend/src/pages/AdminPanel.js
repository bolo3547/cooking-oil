import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPanel = () => {
  const [devices, setDevices] = useState([]);
  const [users, setUsers] = useState([]);
  const [newDevice, setNewDevice] = useState({ deviceId: '', name: '', location: '', tank_height_cm: '', max_capacity_kg: '' });
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'viewer' });

  useEffect(() => {
    fetchDevices();
    fetchUsers();
  }, []);

  const fetchDevices = async () => {
    const response = await axios.get(`${process.env.REACT_APP_API_BASE_URL}/devices`);
    setDevices(response.data);
  };

  const fetchUsers = async () => {
    const response = await axios.get(`${process.env.REACT_APP_API_BASE_URL}/users`);
    setUsers(response.data);
  };

  const addDevice = async () => {
    await axios.post(`${process.env.REACT_APP_API_BASE_URL}/devices/register`, newDevice);
    fetchDevices();
    setNewDevice({ deviceId: '', name: '', location: '', tank_height_cm: '', max_capacity_kg: '' });
  };

  const addUser = async () => {
    await axios.post(`${process.env.REACT_APP_API_BASE_URL}/users`, newUser);
    fetchUsers();
    setNewUser({ name: '', email: '', password: '', role: 'viewer' });
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Panel</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Add Device</h2>
          <input placeholder="Device ID" value={newDevice.deviceId} onChange={(e) => setNewDevice({ ...newDevice, deviceId: e.target.value })} className="border p-2 w-full mb-2" />
          <input placeholder="Name" value={newDevice.name} onChange={(e) => setNewDevice({ ...newDevice, name: e.target.value })} className="border p-2 w-full mb-2" />
          <input placeholder="Location" value={newDevice.location} onChange={(e) => setNewDevice({ ...newDevice, location: e.target.value })} className="border p-2 w-full mb-2" />
          <input placeholder="Tank Height (cm)" type="number" value={newDevice.tank_height_cm} onChange={(e) => setNewDevice({ ...newDevice, tank_height_cm: e.target.value })} className="border p-2 w-full mb-2" />
          <input placeholder="Max Capacity (kg)" type="number" value={newDevice.max_capacity_kg} onChange={(e) => setNewDevice({ ...newDevice, max_capacity_kg: e.target.value })} className="border p-2 w-full mb-2" />
          <button onClick={addDevice} className="bg-blue-500 text-white px-4 py-2 rounded">Add Device</button>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Add User</h2>
          <input placeholder="Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="border p-2 w-full mb-2" />
          <input placeholder="Email" type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="border p-2 w-full mb-2" />
          <input placeholder="Password" type="password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="border p-2 w-full mb-2" />
          <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="border p-2 w-full mb-2">
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
          <button onClick={addUser} className="bg-blue-500 text-white px-4 py-2 rounded">Add User</button>
        </div>
      </div>
      <div className="mt-6">
        <h2 className="text-lg font-semibold mb-2">Devices</h2>
        <ul>
          {devices.map(d => <li key={d.id}>{d.name} - {d.deviceId}</li>)}
        </ul>
      </div>
      <div className="mt-6">
        <h2 className="text-lg font-semibold mb-2">Users</h2>
        <ul>
          {users.map(u => <li key={u.id}>{u.name} - {u.email} ({u.role})</li>)}
        </ul>
      </div>
    </div>
  );
};

export default AdminPanel;
