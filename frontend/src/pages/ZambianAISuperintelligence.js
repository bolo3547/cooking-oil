import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, BarChart, Bar, ScatterChart, Scatter } from 'recharts';

const ZambianAISuperintelligence = () => {
  const [aiSystems, setAiSystems] = useState({});
  const [predictions, setPredictions] = useState([]);
  const [activeTab, setActiveTab] = useState('neuralink');
  const [brainwaveData, setBrainwaveData] = useState([]);

  useEffect(() => {
    fetchAISystems();
    fetchPredictions();
    initializeBrainwaveInterface();
  }, []);

  const fetchAISystems = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/zambian-ai/systems`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setAiSystems(data);
    } catch (error) {
      console.error('Error fetching AI systems:', error);
    }
  };

  const fetchPredictions = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/zambian-ai/predictions`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await response.json();
      setPredictions(data);
    } catch (error) {
      console.error('Error fetching predictions:', error);
    }
  };

  const initializeBrainwaveInterface = () => {
    // Simulate brainwave data for Neuralink-style interface
    setBrainwaveData([
      { frequency: 'Alpha', amplitude: 45, focus: 85 },
      { frequency: 'Beta', amplitude: 32, focus: 92 },
      { frequency: 'Theta', amplitude: 28, focus: 78 },
      { frequency: 'Delta', amplitude: 15, focus: 65 }
    ]);
  };

  const deployAISystem = async (systemType) => {
    try {
      await fetch(`${process.env.REACT_APP_API_BASE_URL}/zambian-ai/deploy/${systemType}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      alert(`${systemType} AI system deployed across Zambia!`);
      fetchAISystems();
    } catch (error) {
      console.error('Error deploying AI system:', error);
    }
  };

  const tabs = [
    { id: 'neuralink', label: '🧠 Neuralink', icon: '🧠' },
    { id: 'autonomous', label: '🤖 Autonomous', icon: '🤖' },
    { id: 'sustainable', label: '🌱 Sustainable', icon: '🌱' },
    { id: 'propulsion', label: '🚀 Propulsion', icon: '🚀' },
    { id: 'mining', label: '⛏️ Mining AI', icon: '⛏️' },
    { id: 'healthcare', label: '🏥 Healthcare', icon: '🏥' }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-4xl font-bold mb-2">🇿🇲 Zambian Superintelligence Network</h1>
        <p className="text-xl text-blue-100">AI that will make Zambia greater than every country on Earth</p>
        <div className="mt-4 flex items-center space-x-4">
          <div className="bg-white bg-opacity-20 rounded-lg px-4 py-2">
            <span className="text-2xl font-bold">{aiSystems.totalSystems || 0}</span>
            <span className="text-sm"> AI Systems Active</span>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg px-4 py-2">
            <span className="text-2xl font-bold">{aiSystems.zambianImpact || 0}%</span>
            <span className="text-sm"> Economic Impact</span>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg px-4 py-2">
            <span className="text-2xl font-bold">{aiSystems.globalRank || 0}</span>
            <span className="text-sm"> Global AI Rank</span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 mb-6 bg-gray-100 p-2 rounded-lg">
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

      {/* Neuralink Tab */}
      {activeTab === 'neuralink' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-lg p-6 text-white">
            <h2 className="text-2xl font-bold mb-4">🧠 Neuralink Brain-Computer Interface</h2>
            <p className="mb-6">Direct neural control of oil monitoring systems through thought alone</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white bg-opacity-10 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4">Brainwave Activity</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={brainwaveData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="frequency" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar name="Amplitude" dataKey="amplitude" stroke="#fff" fill="#fff" fillOpacity={0.3} />
                    <Radar name="Focus" dataKey="focus" stroke="#ffd700" fill="#ffd700" fillOpacity={0.3} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-4">
                <div className="bg-white bg-opacity-10 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Neural Commands</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>System Status:</span>
                      <span className="text-green-300">🟢 Connected</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Thought Accuracy:</span>
                      <span className="text-blue-300">94.7%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Response Time:</span>
                      <span className="text-yellow-300">12ms</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => deployAISystem('neuralink')}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
                >
                  Deploy Neuralink Network
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Thought-Controlled Operations</h3>
              <ul className="space-y-2 text-sm">
                <li>✅ Emergency shutdown via thought</li>
                <li>✅ Predictive maintenance alerts</li>
                <li>✅ Real-time system optimization</li>
                <li>✅ Multi-device control</li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Zambian Applications</h3>
              <ul className="space-y-2 text-sm">
                <li>🏥 Remote healthcare monitoring</li>
                <li>🚜 Agricultural automation</li>
                <li>⛏️ Mining safety systems</li>
                <li>🏫 Educational neural training</li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Global Impact</h3>
              <ul className="space-y-2 text-sm">
                <li>🌍 85% reduction in accidents</li>
                <li>⚡ 300% increase in productivity</li>
                <li>💰 $50B annual economic boost</li>
                <li>🧠 Enhanced human capabilities</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Autonomous Tab */}
      {activeTab === 'autonomous' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl shadow-lg p-6 text-white">
            <h2 className="text-2xl font-bold mb-4">🤖 Full Self-Driving Oil Networks</h2>
            <p className="mb-6">Autonomous systems that manage Zambia's entire energy infrastructure</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white bg-opacity-10 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4">Autonomous Performance</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={predictions.autonomous || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="efficiency" stroke="#fff" name="Efficiency %" />
                    <Line type="monotone" dataKey="uptime" stroke="#ffd700" name="Uptime %" />
                    <Line type="monotone" dataKey="savings" stroke="#00ff00" name="Cost Savings $" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-4">
                <div className="bg-white bg-opacity-10 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Autonomous Capabilities</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Self-Healing:</span>
                      <span className="text-green-300">99.9%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Predictive Actions:</span>
                      <span className="text-blue-300">1,247/day</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Human Override:</span>
                      <span className="text-yellow-300">0.1%</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => deployAISystem('autonomous')}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all"
                >
                  Deploy Autonomous Networks
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sustainable Tab */}
      {activeTab === 'sustainable' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-green-500 to-teal-500 rounded-xl shadow-lg p-6 text-white">
            <h2 className="text-2xl font-bold mb-4">🌱 Carbon Negative Energy Systems</h2>
            <p className="mb-6">AI-driven transition to 100% renewable energy across Zambia</p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
              <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-green-300">85%</div>
                <div className="text-sm">Renewable Energy</div>
              </div>
              <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-blue-300">-2.4M</div>
                <div className="text-sm">CO2 Tons Reduced</div>
              </div>
              <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-yellow-300">$1.2B</div>
                <div className="text-sm">Annual Savings</div>
              </div>
            </div>

            <button
              onClick={() => deployAISystem('sustainable')}
              className="w-full bg-gradient-to-r from-green-600 to-teal-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-700 hover:to-teal-700 transition-all"
            >
              Deploy Carbon Negative Systems
            </button>
          </div>
        </div>
      )}

      {/* Propulsion Tab */}
      {activeTab === 'propulsion' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-xl shadow-lg p-6 text-white">
            <h2 className="text-2xl font-bold mb-4">🚀 SpaceX-Style Energy Rockets</h2>
            <p className="mb-6">Revolutionary energy storage and distribution systems</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white bg-opacity-10 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4">Energy Rocket Performance</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={predictions.propulsion || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="system" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="capacity" fill="#fff" name="Capacity MW" />
                    <Bar dataKey="efficiency" fill="#ffd700" name="Efficiency %" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-4">
                <div className="bg-white bg-opacity-10 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Rocket Systems</h4>
                  <ul className="space-y-1 text-sm">
                    <li>⚡ MegaPack Energy Storage</li>
                    <li>🚀 Rapid Energy Deployment</li>
                    <li>🛰️ Satellite Power Beaming</li>
                    <li>🔋 Nuclear Micro-Reactors</li>
                  </ul>
                </div>

                <button
                  onClick={() => deployAISystem('propulsion')}
                  className="w-full bg-gradient-to-r from-red-600 to-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-red-700 hover:to-orange-700 transition-all"
                >
                  Launch Energy Rockets
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mining Tab */}
      {activeTab === 'mining' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-yellow-500 to-amber-500 rounded-xl shadow-lg p-6 text-white">
            <h2 className="text-2xl font-bold mb-4">⛏️ AI-Driven Mining Revolution</h2>
            <p className="mb-6">Transform Zambia's mining industry with autonomous AI systems</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white bg-opacity-10 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-4">Mining AI Performance</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <ScatterChart data={predictions.mining || []}>
                    <CartesianGrid />
                    <XAxis dataKey="efficiency" name="Efficiency %" />
                    <YAxis dataKey="safety" name="Safety Score" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter name="Mining Sites" dataKey="productivity" fill="#fff" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-4">
                <div className="bg-white bg-opacity-10 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">AI Mining Features</h4>
                  <ul className="space-y-1 text-sm">
                    <li>🤖 Autonomous drilling rigs</li>
                    <li>🔍 Real-time ore detection</li>
                    <li>👷 Worker safety monitoring</li>
                    <li>📊 Predictive maintenance</li>
                  </ul>
                </div>

                <button
                  onClick={() => deployAISystem('mining')}
                  className="w-full bg-gradient-to-r from-yellow-600 to-amber-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-yellow-700 hover:to-amber-700 transition-all"
                >
                  Deploy Mining AI
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Healthcare Tab */}
      {activeTab === 'healthcare' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl shadow-lg p-6 text-white">
            <h2 className="text-2xl font-bold mb-4">🏥 AI Healthcare Revolution</h2>
            <p className="mb-6">Bring world-class healthcare to every Zambian through AI</p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
              <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-pink-300">95%</div>
                <div className="text-sm">Disease Detection</div>
              </div>
              <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-rose-300">10M</div>
                <div className="text-sm">Lives Saved</div>
              </div>
              <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
                <div className="text-3xl font-bold text-purple-300">$500M</div>
                <div className="text-sm">Annual Savings</div>
              </div>
            </div>

            <button
              onClick={() => deployAISystem('healthcare')}
              className="w-full bg-gradient-to-r from-pink-600 to-rose-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-pink-700 hover:to-rose-700 transition-all"
            >
              Deploy Healthcare AI
            </button>
          </div>
        </div>
      )}

      {/* Global Impact Summary */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">🌍 Global Impact of Zambian AI</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-300">#1</div>
            <div className="text-sm">AI Innovation Leader</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-300">$2.4T</div>
            <div className="text-sm">Economic Value Created</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-300">500M</div>
            <div className="text-sm">Lives Improved</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-300">85%</div>
            <div className="text-sm">Poverty Reduction</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZambianAISuperintelligence;