import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';

const MaintenanceScheduler = () => {
  const { user } = useAuth();
  const [maintenanceTasks, setMaintenanceTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    deviceId: '',
    type: 'inspection',
    priority: 'medium',
    scheduledDate: '',
    description: '',
    assignedTo: ''
  });

  useEffect(() => {
    fetchMaintenanceTasks();
  }, []);

  const fetchMaintenanceTasks = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/maintenance/tasks`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setMaintenanceTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching maintenance tasks:', error);
      setMaintenanceTasks([]);
    }
  };

  const createMaintenanceTask = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/maintenance/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newTask)
      });

      if (response.ok) {
        setNewTask({
          deviceId: '',
          type: 'inspection',
          priority: 'medium',
          scheduledDate: '',
          description: '',
          assignedTo: ''
        });
        fetchMaintenanceTasks();
      }
    } catch (error) {
      console.error('Error creating maintenance task:', error);
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await fetch(`${process.env.REACT_APP_API_BASE_URL}/maintenance/tasks/${taskId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status })
      });
      fetchMaintenanceTasks();
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'in_progress': return 'text-blue-600 bg-blue-100';
      case 'overdue': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Maintenance Scheduler</h1>

        {/* Create New Task */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Schedule New Maintenance Task</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Device</label>
              <select
                value={newTask.deviceId}
                onChange={(e) => setNewTask({...newTask, deviceId: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Device</option>
                <option value="TANK_MAIN_1">Main Tank 1</option>
                <option value="TANK_MAIN_2">Main Tank 2</option>
                <option value="TANK_RESERVE_1">Reserve Tank 1</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Task Type</label>
              <select
                value={newTask.type}
                onChange={(e) => setNewTask({...newTask, type: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="inspection">Inspection</option>
                <option value="cleaning">Cleaning</option>
                <option value="repair">Repair</option>
                <option value="calibration">Calibration</option>
                <option value="replacement">Replacement</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Scheduled Date</label>
              <input
                type="datetime-local"
                value={newTask.scheduledDate}
                onChange={(e) => setNewTask({...newTask, scheduledDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assigned To</label>
              <input
                type="text"
                value={newTask.assignedTo}
                onChange={(e) => setNewTask({...newTask, assignedTo: e.target.value})}
                placeholder="Technician name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={newTask.description}
                onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                placeholder="Task description and notes"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={createMaintenanceTask}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Schedule Task
            </button>
          </div>
        </div>

        {/* Maintenance Tasks List */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Scheduled Maintenance Tasks</h2>
          {!Array.isArray(maintenanceTasks) || maintenanceTasks.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No maintenance tasks scheduled</p>
          ) : (
            maintenanceTasks.map(task => (
              <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <span className="font-medium">{task.deviceId}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                      {task.priority.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(task.scheduledDate).toLocaleString()}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                  <div>
                    <span className="text-sm font-medium text-gray-700">Type:</span>
                    <span className="ml-2 text-sm text-gray-600">{task.type}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-700">Assigned to:</span>
                    <span className="ml-2 text-sm text-gray-600">{task.assignedTo || 'Unassigned'}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-700">Created:</span>
                    <span className="ml-2 text-sm text-gray-600">
                      {new Date(task.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <p className="text-gray-700 mb-3">{task.description}</p>

                {user?.role === 'admin' && (
                  <div className="flex space-x-2">
                    {task.status === 'pending' && (
                      <button
                        onClick={() => updateTaskStatus(task.id, 'in_progress')}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                      >
                        Start Task
                      </button>
                    )}
                    {task.status === 'in_progress' && (
                      <button
                        onClick={() => updateTaskStatus(task.id, 'completed')}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
                      >
                        Complete Task
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MaintenanceScheduler;