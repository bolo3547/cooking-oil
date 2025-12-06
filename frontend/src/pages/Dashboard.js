import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/apiClient';
import io from 'socket.io-client';
import { useAuth } from '../hooks/useAuth';

const Dashboard = () => {
  const { user } = useAuth();
  const [tanks, setTanks] = useState([]);
  const [readings, setReadings] = useState({});
  const [devices, setDevices] = useState({});
  const [filters, setFilters] = useState({ location: '', status: '' });

  useEffect(() => {
    if (user) {
      fetchDevices();
      fetchReadings();

      const socket = io(process.env.REACT_APP_WS_URL);
      socket.on('oil_update', (data) => {
        setReadings(prev => ({ ...prev, [data.deviceId]: data }));
        showNotification(data);
      });

      requestNotificationPermission();

      return () => socket.disconnect();
    }
  }, [user]);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        // Subscribe to push notifications if service worker is available
        if ('serviceWorker' in navigator && 'PushManager' in window) {
            try {
              const registration = await navigator.serviceWorker.ready;
              const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(process.env.REACT_APP_VAPID_PUBLIC_KEY)
              });
              // Send subscription to server
              await apiClient.post('/users/notifications/subscribe', subscription);
            } catch (error) {
              console.log('Push subscription failed:', error);
            }
        }
      }
    }
  };

  const showNotification = (data) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const isCritical = data.percentage <= 15;
      const isWarning = data.percentage <= 30;

      if (isCritical || isWarning) {
        const title = isCritical ? '🚨 Critical Oil Level Alert' : '⚠️ Low Oil Level Warning';
        const body = `${devices[data.deviceId]?.name || data.deviceId} oil level is at ${data.percentage.toFixed(1)}%`;

        new Notification(title, {
          body,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: `oil-alert-${data.deviceId}`,
          requireInteraction: isCritical,
          silent: false,
          vibrate: isCritical ? [200, 100, 200, 100, 200] : [100, 50, 100]
        });
      }
    }
  };

  // Utility function to convert VAPID key
  const urlBase64ToUint8Array = (base64String) => {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  const fetchDevices = async () => {
    try {
      const response = await apiClient.get('/devices');
      const devicesMap = {};
      response.data.forEach(d => devicesMap[d.deviceId] = d);
      setDevices(devicesMap);
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  const fetchTanks = async () => {
    try {
      const response = await apiClient.get('/devices');
      setTanks(response.data);
    } catch (error) {
      console.error('Error fetching tanks:', error);
    }
  };

  const fetchReadings = async () => {
    try {
      const response = await apiClient.get('/oil/latest');
      const readingsMap = {};
      response.data.forEach(r => readingsMap[r.deviceId] = r);
      setReadings(readingsMap);
    } catch (error) {
      console.error('Error fetching readings:', error);
    }
  };

  const filteredTanks = Object.values(devices).filter(device => {
    if (filters.location && !device.location.includes(filters.location)) return false;
    const reading = readings[device.deviceId];
    if (filters.status) {
      let status = 'full';
      if (reading?.percentage <= 15) status = 'critical';
      else if (reading?.percentage <= 30) status = 'low';
      else if (reading?.percentage <= 60) status = 'medium';
      if (status !== filters.status) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div className="mb-4 lg:mb-0">
            <h1 className="text-3xl font-bold text-indigo-900">kupisa cooking oil company cooking oil</h1>
            <p className="text-indigo-600 mt-1">Advanced real-time oil level monitoring and management</p>
          </div>

          {/* Quick Stats */}
          <div className="flex space-x-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-indigo-600">{Object.keys(devices).length}</div>
              <div className="text-sm text-gray-500">Total Tanks</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-600">
                {Object.values(readings).filter(r => r?.percentage > 60).length}
              </div>
              <div className="text-sm text-gray-500">Optimal</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-600">
                {Object.values(readings).filter(r => r?.percentage <= 30).length}
              </div>
              <div className="text-sm text-gray-500">Attention</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Location:</label>
            <select
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Locations</option>
              {[...new Set(Object.values(devices).map(d => d.location))].map(loc =>
                <option key={loc} value={loc}>{loc}</option>
              )}
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Status:</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Status</option>
              <option value="critical">Critical (≤15%)</option>
              <option value="low">Low (≤30%)</option>
              <option value="medium">Medium (≤60%)</option>
              <option value="full">Optimal (>60%)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tank Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredTanks.map(device => {
          const reading = readings[device.deviceId];
          const percentage = reading?.percentage || 0;

          return (
            <Link key={device.deviceId} to={`/tank/${device.deviceId}`} className="block group">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 overflow-hidden">
                {/* Card Header */}
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                        <span className="text-indigo-600 text-lg">🛢️</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                          {device.name}
                        </h3>
                        <p className="text-sm text-gray-500">{device.location}</p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      percentage <= 15 ? 'bg-red-100 text-red-800' :
                      percentage <= 30 ? 'bg-amber-100 text-amber-800' :
                      percentage <= 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-emerald-100 text-emerald-800'
                    }`}>
                      {percentage <= 15 ? 'Critical' :
                       percentage <= 30 ? 'Low' :
                       percentage <= 60 ? 'Medium' : 'Optimal'}
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-4">
                  {/* Oil Level Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">Oil Level</span>
                      <span className="text-lg font-bold text-gray-900">{percentage.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          percentage <= 15 ? 'bg-red-500' :
                          percentage <= 30 ? 'bg-amber-500' :
                          percentage <= 60 ? 'bg-yellow-500' :
                          'bg-emerald-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Tank Details */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Capacity:</span>
                      <span className="font-medium">{device.max_capacity_kg} kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Height:</span>
                      <span className="font-medium">{device.tank_height_cm} cm</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Flow Rate:</span>
                      <span className={`font-medium ${
                        reading?.flow_rate_lpm > 40 ? 'text-red-600' :
                        reading?.flow_rate_lpm > 0 && reading?.flow_rate_lpm < 5 ? 'text-amber-600' :
                        'text-emerald-600'
                      }`}>
                        {reading?.flow_rate_lpm?.toFixed(1) || 0} LPM
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Pump:</span>
                      <span className={`font-medium ${
                        device.pump_status === 'on' ? 'text-emerald-600' :
                        device.pump_status === 'maintenance' ? 'text-amber-600' :
                        'text-gray-600'
                      }`}>
                        {device.pump_status}
                      </span>
                    </div>
                  </div>

                  {/* Last Updated */}
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Last updated</span>
                      <span>{reading ? new Date(reading.createdAt).toLocaleString() : 'Never'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredTanks.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🛢️</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No tanks found</h3>
          <p className="text-gray-600">
            {Object.keys(devices).length === 0
              ? "No oil tanks have been registered yet. Contact your administrator to add tanks."
              : "No tanks match your current filters. Try adjusting your search criteria."
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
