import React, { useState } from 'react';
import apiClient from '../api/apiClient';

const Reports = () => {
  const [deviceId, setDeviceId] = useState('');
  const [range, setRange] = useState('24h');
  const [data, setData] = useState([]);

  const fetchReport = async () => {
    try {
      const response = await apiClient.get(`/oil/history?deviceId=${deviceId}&range=${range}`);
      setData(response.data);
    } catch (error) {
      console.error('fetchReport error:', error);
    }
  };

  const exportCSV = () => {
    const csv = 'Time,Percentage,KG,Flow Rate\n' + data.map(d => `${d.createdAt},${d.percentage},${d.kg_remaining},${d.flow_rate_lpm || 0}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'report.csv';
    a.click();
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Reports</h1>
      <div className="mb-4">
        <input placeholder="Device ID" value={deviceId} onChange={(e) => setDeviceId(e.target.value)} className="border p-2 mr-2" />
        <select value={range} onChange={(e) => setRange(e.target.value)} className="border p-2 mr-2">
          <option value="24h">24 Hours</option>
          <option value="7d">7 Days</option>
        </select>
        <button onClick={fetchReport} className="bg-blue-500 text-white px-4 py-2 rounded mr-2">Fetch</button>
        <button onClick={exportCSV} className="bg-green-500 text-white px-4 py-2 rounded">Export CSV</button>
      </div>
      <table className="w-full bg-white shadow rounded">
        <thead>
          <tr>
            <th className="p-2">Time</th>
            <th className="p-2">Percentage</th>
            <th className="p-2">KG Remaining</th>
            <th className="p-2">Flow Rate (LPM)</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => (
            <tr key={i}>
              <td className="p-2">{new Date(d.createdAt).toLocaleString()}</td>
              <td className="p-2">{d.percentage.toFixed(1)}%</td>
              <td className="p-2">{d.kg_remaining.toFixed(1)}</td>
              <td className="p-2">{(d.flow_rate_lpm || 0).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Reports;
