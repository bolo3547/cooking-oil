import React, { useState, useEffect } from 'react';

const ComplianceReporting = () => {
  const [reports, setReports] = useState([]);
  const [complianceStatus, setComplianceStatus] = useState({});
  const [activeTab, setActiveTab] = useState('reports');

  useEffect(() => {
    fetchReports();
    fetchComplianceStatus();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/compliance/reports`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setReports(data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const fetchComplianceStatus = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/compliance/status`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setComplianceStatus(data);
    } catch (error) {
      console.error('Error fetching compliance status:', error);
    }
  };

  const generateReport = async (type) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/compliance/reports/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ type })
      });

      if (response.ok) {
        alert(`${type} report generated successfully!`);
        fetchReports();
      }
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  const downloadReport = (reportId) => {
    // In a real app, this would download the actual file
    alert(`Downloading report ${reportId}...`);
  };

  const getComplianceColor = (status) => {
    switch (status) {
      case 'compliant': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'non-compliant': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const tabs = [
    { id: 'reports', label: 'Reports', icon: '📊' },
    { id: 'compliance', label: 'Compliance Status', icon: '✅' },
    { id: 'audits', label: 'Audit Logs', icon: '📝' }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Compliance & Reporting</h1>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            {/* Generate New Reports */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Generate Reports</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => generateReport('monthly')}
                  className="bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  📅 Monthly Report
                </button>
                <button
                  onClick={() => generateReport('quarterly')}
                  className="bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  📈 Quarterly Report
                </button>
                <button
                  onClick={() => generateReport('annual')}
                  className="bg-purple-600 text-white px-4 py-3 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  📊 Annual Report
                </button>
              </div>
            </div>

            {/* Report History */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Report History</h2>
              <div className="space-y-4">
                {reports.map(report => (
                  <div key={report.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-medium">{report.name}</h3>
                        <p className="text-sm text-gray-600">
                          Generated: {new Date(report.generatedAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          report.status === 'completed' ? 'text-green-600 bg-green-100' :
                          report.status === 'processing' ? 'text-blue-600 bg-blue-100' :
                          'text-gray-600 bg-gray-100'
                        }`}>
                          {report.status}
                        </span>
                        <p className="text-sm text-gray-600 mt-1">{report.size}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">
                        Period: {report.period} • Type: {report.type}
                      </div>
                      <div className="space-x-2">
                        <button
                          onClick={() => downloadReport(report.id)}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                        >
                          Download
                        </button>
                        <button className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700 transition-colors">
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Compliance Status Tab */}
        {activeTab === 'compliance' && (
          <div className="space-y-6">
            {/* Overall Compliance Score */}
            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Compliance Score</h2>
                  <p className="text-green-100">Overall system compliance status</p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold">{complianceStatus.overallScore}%</div>
                  <div className="text-green-100">Last updated: {new Date().toLocaleDateString()}</div>
                </div>
              </div>
            </div>

            {/* Compliance Categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {complianceStatus.categories?.map(category => (
                <div key={category.name} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium">{category.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplianceColor(category.status)}`}>
                      {category.status}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Score:</span>
                      <span className="font-medium">{category.score}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Last Check:</span>
                      <span>{new Date(category.lastCheck).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Next Check:</span>
                      <span>{new Date(category.nextCheck).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {category.issues > 0 && (
                    <div className="mt-3 p-2 bg-red-50 rounded text-sm text-red-700">
                      ⚠️ {category.issues} issues require attention
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Regulatory Requirements */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4">Regulatory Requirements</h3>
              <div className="space-y-3">
                {complianceStatus.regulations?.map(regulation => (
                  <div key={regulation.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium">{regulation.name}</h4>
                      <p className="text-sm text-gray-600">{regulation.description}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplianceColor(regulation.compliance)}`}>
                        {regulation.compliance}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        Due: {new Date(regulation.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Audit Logs Tab */}
        {activeTab === 'audits' && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Audit Logs</h2>
            <div className="space-y-3">
              {complianceStatus.auditLogs?.map(log => (
                <div key={log.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className={`text-lg ${
                        log.action === 'CREATE' ? '📝' :
                        log.action === 'UPDATE' ? '✏️' :
                        log.action === 'DELETE' ? '🗑️' : '👁️'
                      }`}></span>
                      <div>
                        <p className="font-medium">{log.action} {log.resource}</p>
                        <p className="text-sm text-gray-600">User: {log.user}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">
                        {new Date(log.timestamp).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">{log.ipAddress}</p>
                    </div>
                  </div>

                  {log.details && (
                    <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                      <strong>Details:</strong> {log.details}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComplianceReporting;