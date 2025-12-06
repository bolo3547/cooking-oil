import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import apiClient from '../api/apiClient';
import io from 'socket.io-client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import SocialFeatures from '../components/SocialFeatures';

const TankDetail = () => {
  const { deviceId } = useParams();
  const [tank, setTank] = useState(null);
  const [reading, setReading] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchTank();
    fetchReading();
    fetchHistory();

    const socket = io(process.env.REACT_APP_WS_URL);
    socket.on('oil_update', (data) => {
      if (data.deviceId === deviceId) {
        setReading(data);
      }
    });

    return () => socket.disconnect();
  }, [deviceId]);

  const fetchTank = async () => {
    try {
      const response = await apiClient.get(`/devices/${deviceId}`);
      setTank(response.data);
    } catch (error) {
      console.error('fetchTank error:', error);
    }
  };

  const fetchReading = async () => {
    try {
      const response = await apiClient.get(`/oil/latest?deviceId=${deviceId}`);
      setReading(response.data);
    } catch (error) {
      console.error('fetchReading error:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await apiClient.get(`/oil/history?deviceId=${deviceId}&range=24h`);
      setHistory(response.data.reverse());
    } catch (error) {
      console.error('fetchHistory error:', error);
    }
  };

  const getStatusColor = (percentage) => {
    if (percentage <= 15) return 'text-red-500';
    if (percentage <= 30) return 'text-orange-500';
    if (percentage <= 60) return 'text-yellow-500';
    return 'text-green-500';
  };

  if (!tank || !reading) return <div>Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">{tank.name}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Current Level</h2>
          <div className="text-center">
            <div className={`text-6xl font-bold ${getStatusColor(reading.percentage)}`}>
              {reading.percentage.toFixed(1)}%
            </div>
            <p>{reading.level_cm.toFixed(1)} cm</p>
            <p>{reading.kg_remaining.toFixed(1)} kg</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">24h History</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="createdAt" tickFormatter={(tick) => new Date(tick).toLocaleTimeString()} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="percentage" stroke="#8884d8" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Social Features */}
      <div className="mt-8">
        <SocialFeatures />
      </div>
    </div>
  );
};

export default TankDetail;
