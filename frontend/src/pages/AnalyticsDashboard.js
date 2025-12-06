import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import apiClient from '../api/apiClient';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AnalyticsDashboard = () => {
  const [insights, setInsights] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedDevice, setSelectedDevice] = useState('TANK_MAIN_1');
  const [timeRange, setTimeRange] = useState('24h');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [insightsRes, historyRes] = await Promise.all([
          apiClient.get(`/oil/insights/${selectedDevice}`),
          apiClient.get(`/oil/history?deviceId=${selectedDevice}&range=${timeRange}`)
        ]);

        setInsights(insightsRes.data.insights || []);
        setHistoricalData(historyRes.data || []);
      } catch (error) {
        console.error('Error fetching analytics:', error);
        setErrorMessage('Cannot load analytics. Please check your permissions or login.');
      }
    };
    fetchAnalytics();
  }, [selectedDevice, timeRange]);

  const chartData = {
    labels: historicalData.map(d => new Date(d.createdAt).toLocaleTimeString()),
    datasets: [
      {
        label: 'Oil Level (%)',
        data: historicalData.map(d => d.percentage),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Flow Rate (LPM)',
        data: historicalData.map(d => d.flow_rate_lpm || 0),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        yAxisID: 'y1',
        tension: 0.4,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    stacked: false,
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
          display: true,
          text: 'Oil Level (%)'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        title: {
          display: true,
          text: 'Flow Rate (LPM)'
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  const getInsightIcon = (type) => {
    switch (type) {
      case 'critical': return '🚨';
      case 'warning': return '⚠️';
      case 'alert': return '🔔';
      case 'info': return 'ℹ️';
      default: return '📊';
    }
  };

  const getInsightColor = (type) => {
    switch (type) {
      case 'critical': return 'bg-red-50 border-red-200 text-red-800';
      case 'warning': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'alert': return 'bg-orange-50 border-orange-200 text-orange-800';
      case 'info': return 'bg-blue-50 border-blue-200 text-blue-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        {errorMessage && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {errorMessage}
          </div>
        )}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI Analytics Dashboard</h1>
            <p className="text-gray-600 mt-1">Advanced insights and predictive analytics</p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={selectedDevice}
              onChange={(e) => setSelectedDevice(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="TANK_MAIN_1">Main Tank 1</option>
              <option value="TANK_SIDE_1">Side Tank 1</option>
            </select>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="24h">24 Hours</option>
              <option value="7d">7 Days</option>
            </select>
          </div>
        </div>

        {/* AI Insights */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center">
            <span className="mr-2">🤖</span>
            AI Insights & Predictions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((insight, index) => (
              <div key={index} className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}>
                <div className="flex items-start">
                  <span className="text-2xl mr-3">{getInsightIcon(insight.type)}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{insight.title}</h3>
                    <p className="text-sm mt-1">{insight.message}</p>
                    <p className="text-sm font-medium mt-2 text-gray-700">💡 {insight.action}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4">Oil Level & Flow Trends</h3>
            <Line data={chartData} options={chartOptions} />
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4">Usage Patterns</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span>Average Oil Level</span>
                <span className="font-bold">
                  {historicalData.length > 0
                    ? (historicalData.reduce((sum, d) => sum + d.percentage, 0) / historicalData.length).toFixed(1)
                    : 0}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Average Flow Rate</span>
                <span className="font-bold">
                  {historicalData.length > 0
                    ? (historicalData.reduce((sum, d) => sum + (d.flow_rate_lpm || 0), 0) / historicalData.length).toFixed(1)
                    : 0} LPM
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Data Points</span>
                <span className="font-bold">{historicalData.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Time Range</span>
                <span className="font-bold">{timeRange}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;