import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar } from 'recharts';

const NeuralNetworksControl = () => {
  const [neuralNetworks, setNeuralNetworks] = useState({});
  const [trainingData, setTrainingData] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchNeuralNetworks();
    fetchTrainingData();
    fetchPredictions();
  }, []);

  const fetchNeuralNetworks = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/neural-networks/status`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setNeuralNetworks(data);
    } catch (error) {
      console.error('Error fetching neural networks:', error);
    }
  };

  const fetchTrainingData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/neural-networks/training`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setTrainingData(data);
    } catch (error) {
      console.error('Error fetching training data:', error);
    }
  };

  const fetchPredictions = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/neural-networks/predictions`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setPredictions(data);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    }
  };

  const deployModel = async (modelType) => {
    try {
      await fetch(`${process.env.REACT_APP_API_BASE_URL}/neural-networks/deploy/${modelType}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      alert(`${modelType} model deployment initiated!`);
      fetchNeuralNetworks();
    } catch (error) {
      console.error('Error deploying model:', error);
    }
  };

  const retrainModel = async (modelType) => {
    try {
      await fetch(`${process.env.REACT_APP_API_BASE_URL}/neural-networks/retrain/${modelType}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      alert(`${modelType} model retraining initiated!`);
    } catch (error) {
      console.error('Error retraining model:', error);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '🧠' },
    { id: 'training', label: 'Training', icon: '🎯' },
    { id: 'predictions', label: 'Predictions', icon: '🔮' },
    { id: 'optimization', label: 'Optimization', icon: '⚡' }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">🧠 Neural Networks Control Center</h1>
        <p className="text-purple-100">Advanced AI systems for autonomous operations and predictive analytics</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Neural Network Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Predictive AI</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  neuralNetworks.predictive?.status === 'active' ? 'text-green-600 bg-green-100' : 'text-yellow-600 bg-yellow-100'
                }`}>
                  {neuralNetworks.predictive?.status || 'training'}
                </span>
              </div>
              <div className="text-2xl font-bold text-blue-600 mb-2">
                {neuralNetworks.predictive?.accuracy || 0}%
              </div>
              <p className="text-sm text-gray-600">Prediction Accuracy</p>
              <button
                onClick={() => deployModel('predictive')}
                className="mt-3 w-full bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
              >
                Deploy Model
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Anomaly Detection</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  neuralNetworks.anomaly?.status === 'active' ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
                }`}>
                  {neuralNetworks.anomaly?.status || 'offline'}
                </span>
              </div>
              <div className="text-2xl font-bold text-red-600 mb-2">
                {neuralNetworks.anomaly?.detections || 0}
              </div>
              <p className="text-sm text-gray-600">Anomalies Detected</p>
              <button
                onClick={() => retrainModel('anomaly')}
                className="mt-3 w-full bg-red-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-red-700 transition-colors"
              >
                Retrain Model
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Optimization AI</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  neuralNetworks.optimization?.status === 'active' ? 'text-green-600 bg-green-100' : 'text-blue-600 bg-blue-100'
                }`}>
                  {neuralNetworks.optimization?.status || 'optimizing'}
                </span>
              </div>
              <div className="text-2xl font-bold text-green-600 mb-2">
                ${neuralNetworks.optimization?.savings || 0}K
              </div>
              <p className="text-sm text-gray-600">Monthly Savings</p>
              <button
                onClick={() => deployModel('optimization')}
                className="mt-3 w-full bg-green-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
              >
                Optimize
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Autonomous Control</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  neuralNetworks.autonomous?.status === 'active' ? 'text-green-600 bg-green-100' : 'text-gray-600 bg-gray-100'
                }`}>
                  {neuralNetworks.autonomous?.status || 'standby'}
                </span>
              </div>
              <div className="text-2xl font-bold text-purple-600 mb-2">
                {neuralNetworks.autonomous?.decisions || 0}
              </div>
              <p className="text-sm text-gray-600">Auto Decisions Made</p>
              <button
                onClick={() => deployModel('autonomous')}
                className="mt-3 w-full bg-purple-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors"
              >
                Enable Autonomy
              </button>
            </div>
          </div>

          {/* Neural Network Performance Radar */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-6">AI Performance Matrix</h3>
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={neuralNetworks.performance || []}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar name="Current" dataKey="current" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                <Radar name="Target" dataKey="target" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Training Tab */}
      {activeTab === 'training' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-6">Neural Network Training Progress</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={trainingData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="epoch" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="loss" stroke="#ef4444" name="Loss" />
                <Line type="monotone" dataKey="accuracy" stroke="#10b981" name="Accuracy %" />
                <Line type="monotone" dataKey="validation" stroke="#3b82f6" name="Validation %" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h4 className="text-lg font-semibold mb-4">Training Metrics</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Current Epoch:</span>
                  <span className="font-medium">{trainingData[trainingData.length - 1]?.epoch || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Training Loss:</span>
                  <span className="font-medium">{trainingData[trainingData.length - 1]?.loss?.toFixed(4) || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Accuracy:</span>
                  <span className="font-medium">{trainingData[trainingData.length - 1]?.accuracy || 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Validation Score:</span>
                  <span className="font-medium">{trainingData[trainingData.length - 1]?.validation || 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Time Remaining:</span>
                  <span className="font-medium">2h 15m</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h4 className="text-lg font-semibold mb-4">Training Controls</h4>
              <div className="space-y-3">
                <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                  Start Training
                </button>
                <button className="w-full bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors">
                  Pause Training
                </button>
                <button className="w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
                  Stop Training
                </button>
                <button className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                  Save Checkpoint
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Predictions Tab */}
      {activeTab === 'predictions' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-6">AI Predictions Dashboard</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-lg font-semibold mb-4">Oil Level Predictions</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={predictions.oilLevels || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="actual" stroke="#8884d8" name="Actual" />
                    <Line type="monotone" dataKey="predicted" stroke="#82ca9d" name="Predicted" strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div>
                <h4 className="text-lg font-semibold mb-4">Maintenance Predictions</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={predictions.maintenance || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="component" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="risk" fill="#ef4444" name="Failure Risk %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h4 className="text-lg font-semibold mb-4">Prediction Accuracy Over Time</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={predictions.accuracy || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="accuracy" stroke="#10b981" name="Prediction Accuracy %" />
                <Line type="monotone" dataKey="confidence" stroke="#3b82f6" name="Confidence Level %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Optimization Tab */}
      {activeTab === 'optimization' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-6">AI-Driven Optimization Engine</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-green-600 mb-2">
                  ${neuralNetworks.optimization?.energySavings || 0}K
                </div>
                <p className="text-gray-600">Energy Cost Savings</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {neuralNetworks.optimization?.efficiency || 0}%
                </div>
                <p className="text-gray-600">System Efficiency</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600 mb-2">
                  {neuralNetworks.optimization?.uptime || 0}%
                </div>
                <p className="text-gray-600">System Uptime</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h4 className="text-lg font-semibold mb-4">Optimization Recommendations</h4>
              <div className="space-y-3">
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="font-medium text-green-800">Reduce peak hour consumption by 15%</p>
                  <p className="text-sm text-green-600">Potential savings: $12,500/month</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="font-medium text-blue-800">Optimize maintenance schedule</p>
                  <p className="text-sm text-blue-600">Reduce downtime by 23%</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <p className="font-medium text-purple-800">Implement predictive controls</p>
                  <p className="text-sm text-purple-600">Improve efficiency by 18%</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h4 className="text-lg font-semibold mb-4">Autonomous Actions</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span>Automatic load balancing</span>
                  <span className="text-green-600">✅ Active</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span>Predictive maintenance</span>
                  <span className="text-green-600">✅ Active</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span>Energy optimization</span>
                  <span className="text-yellow-600">🔄 Learning</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span>Supply chain automation</span>
                  <span className="text-blue-600">🚀 Beta</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NeuralNetworksControl;