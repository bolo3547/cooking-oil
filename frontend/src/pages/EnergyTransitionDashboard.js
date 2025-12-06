import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const EnergyTransitionDashboard = () => {
  const [transitionData, setTransitionData] = useState([]);
  const [carbonFootprint, setCarbonFootprint] = useState({});
  const [renewableIntegration, setRenewableIntegration] = useState({});
  const [optimizationMetrics, setOptimizationMetrics] = useState({});

  useEffect(() => {
    fetchTransitionData();
    fetchCarbonData();
    fetchRenewableData();
    fetchOptimizationMetrics();
  }, []);

  const fetchTransitionData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/energy-transition/progress`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setTransitionData(data);
    } catch (error) {
      console.error('Error fetching transition data:', error);
    }
  };

  const fetchCarbonData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/energy-transition/carbon`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setCarbonFootprint(data);
    } catch (error) {
      console.error('Error fetching carbon data:', error);
    }
  };

  const fetchRenewableData = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/energy-transition/renewables`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setRenewableIntegration(data);
    } catch (error) {
      console.error('Error fetching renewable data:', error);
    }
  };

  const fetchOptimizationMetrics = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/energy-transition/optimization`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setOptimizationMetrics(data);
    } catch (error) {
      console.error('Error fetching optimization data:', error);
    }
  };

  const initiateTransitionPlan = async () => {
    try {
      await fetch(`${process.env.REACT_APP_API_BASE_URL}/energy-transition/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          targetReduction: 50,
          timeline: 5,
          budget: 1000000
        })
      });
      alert('Energy transition plan initiated!');
    } catch (error) {
      console.error('Error initiating transition:', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">🚀 Energy Transition Command Center</h1>
        <p className="text-green-100">Accelerating the shift from fossil fuels to sustainable energy</p>
      </div>

      {/* Transition Progress Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-center">Carbon Reduction Progress</h3>
          <div className="text-center">
            <div className="text-4xl font-bold text-green-600 mb-2">
              {carbonFootprint.reduction || 0}%
            </div>
            <p className="text-gray-600">vs 2020 baseline</p>
            <div className="mt-4 bg-gray-200 rounded-full h-4">
              <div
                className="bg-green-600 h-4 rounded-full transition-all duration-500"
                style={{ width: `${carbonFootprint.reduction || 0}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-center">Renewable Integration</h3>
          <div className="text-center">
            <div className="text-4xl font-bold text-blue-600 mb-2">
              {renewableIntegration.percentage || 0}%
            </div>
            <p className="text-gray-600">of total energy consumption</p>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Solar</span>
                <span>{renewableIntegration.solar || 0}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Wind</span>
                <span>{renewableIntegration.wind || 0}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Hydro</span>
                <span>{renewableIntegration.hydro || 0}%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-center">AI Optimization Savings</h3>
          <div className="text-center">
            <div className="text-4xl font-bold text-purple-600 mb-2">
              ${optimizationMetrics.savings || 0}K
            </div>
            <p className="text-gray-600">annual cost reduction</p>
            <div className="mt-4 text-sm text-gray-600">
              <p>⚡ Energy efficiency: +{optimizationMetrics.efficiency || 0}%</p>
              <p>🔧 Maintenance costs: -{optimizationMetrics.maintenanceReduction || 0}%</p>
              <p>📊 Operational costs: -{optimizationMetrics.operationalReduction || 0}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Transition Roadmap */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-6">Energy Transition Roadmap</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={transitionData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="fossilFuel" stackId="1" stroke="#ef4444" fill="#ef4444" name="Fossil Fuel %" />
            <Area type="monotone" dataKey="renewable" stackId="1" stroke="#10b981" fill="#10b981" name="Renewable %" />
            <Area type="monotone" dataKey="nuclear" stackId="1" stroke="#3b82f6" fill="#3b82f6" name="Nuclear %" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Mars Colony Energy Systems Integration */}
      <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-xl shadow-lg p-6 text-white">
        <h3 className="text-xl font-semibold mb-4">🪐 Mars Colony Energy Systems</h3>
        <p className="mb-4">Integrating lessons from Mars mission energy systems for Earth applications</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white bg-opacity-10 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Nuclear Micro-Reactors</h4>
            <p className="text-sm">Small-scale nuclear power for remote locations</p>
            <div className="mt-2 text-xs">Status: Research Phase</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Solar Panel Optimization</h4>
            <p className="text-sm">AI-driven solar tracking and efficiency</p>
            <div className="mt-2 text-xs">Status: Pilot Deployment</div>
          </div>
          <div className="bg-white bg-opacity-10 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Energy Storage Innovation</h4>
            <p className="text-sm">Next-gen battery technology integration</p>
            <div className="mt-2 text-xs">Status: Testing Phase</div>
          </div>
        </div>
      </div>

      {/* Autonomous Operations */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-6">🤖 Autonomous Operations Center</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-4">AI Decision Making</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span>Automatic maintenance scheduling</span>
                <span className="text-green-600">✅ Active</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span>Predictive energy optimization</span>
                <span className="text-green-600">✅ Active</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span>Autonomous supply chain</span>
                <span className="text-yellow-600">🔄 Training</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span>Self-healing systems</span>
                <span className="text-blue-600">🚀 Beta</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Neural Network Performance</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={optimizationMetrics.neuralNetworkData || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="accuracy" stroke="#8884d8" name="Prediction Accuracy %" />
                <Line type="monotone" dataKey="efficiency" stroke="#82ca9d" name="System Efficiency %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Starlink Integration */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-6">🛰️ Starlink Global Connectivity</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-4">Satellite Monitoring Coverage</h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Global tank monitoring</span>
                <span className="text-green-600">95% coverage</span>
              </div>
              <div className="flex justify-between">
                <span>Real-time satellite imagery</span>
                <span className="text-green-600">Active</span>
              </div>
              <div className="flex justify-between">
                <span>Weather prediction integration</span>
                <span className="text-green-600">Active</span>
              </div>
              <div className="flex justify-between">
                <span>Emergency communication backup</span>
                <span className="text-green-600">Ready</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Orbital Optimization</h4>
            <div className="bg-gray-100 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-2">Satellite constellation status:</p>
              <div className="text-2xl font-bold text-blue-600 mb-2">42,000+ Satellites</div>
              <p className="text-sm text-gray-600">Providing global coverage for remote monitoring</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Center */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl shadow-lg p-6 text-white">
        <h3 className="text-xl font-semibold mb-4">⚡ Rapid Action Center</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={initiateTransitionPlan}
            className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            🚀 Initiate Transition Plan
          </button>
          <button className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
            🤖 Deploy Neural Networks
          </button>
          <button className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
            🛰️ Activate Starlink Monitoring
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnergyTransitionDashboard;