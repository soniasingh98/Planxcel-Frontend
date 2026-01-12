import React, { useState, useEffect } from 'react';
import { CheckSquare, Search } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import TaskCard from '../components/TaskCard';
import ApiService from '../services/api';

const MyTasks = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [taskSearchTerm, setTaskSearchTerm] = useState('');

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const fetchMyTasks = async () => {
    try {
      setLoading(true);
      const data = await ApiService.getMyTasksInActiveSprints();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching my tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTasks = taskSearchTerm.trim() === '' 
    ? tasks 
    : tasks.filter((task) =>
        task.id.toString().includes(taskSearchTerm)
      );

  // Group tasks by status
  const groupedTasks = {
    READY_TO_START: filteredTasks.filter(t => t.status === 'READY_TO_START'),
    IN_DEV: filteredTasks.filter(t => t.status === 'IN_DEV'),
    IN_REVIEW: filteredTasks.filter(t => t.status === 'IN_REVIEW'),
    IN_QA: filteredTasks.filter(t => t.status === 'IN_QA'),
    IN_UAT: filteredTasks.filter(t => t.status === 'IN_UAT'),
    DONE: filteredTasks.filter(t => t.status === 'DONE'),
  };

  const statusLabels = {
    READY_TO_START: 'Ready to Start',
    IN_DEV: 'In Dev',
    IN_REVIEW: 'In Review',
    IN_QA: 'In QA',
    IN_UAT: 'In UAT',
    DONE: 'Done',
  };

  const statusColors = {
    READY_TO_START: 'bg-gray-50 border-t-4 border-t-gray-400',
    IN_DEV: 'bg-blue-50 border-t-4 border-t-blue-500',
    IN_REVIEW: 'border-t-4 border-t-yellow-500',
    IN_QA: 'bg-purple-50 border-t-4 border-t-purple-500',
    IN_UAT: 'bg-orange-50 border-t-4 border-t-orange-500',
    DONE: 'bg-green-50 border-t-4 border-t-green-500',
  };

  return (
  <div className="flex h-screen bg-gray-100 overflow-hidden">
    <Sidebar isOpen={sidebarOpen} />

    <div className="flex-1 flex flex-col overflow-hidden">
      <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-full mx-auto mb-6">
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-gray-800">My Tasks</h1>
            <p className="text-gray-600 mt-2">
              Tasks assigned to you in active sprints
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-lg shadow-sm border border-gray-200">
            <Search size={20} className="text-gray-400" />
            <input
              type="text"
              placeholder="Search by task ID..."
              value={taskSearchTerm}
              onChange={(e) => setTaskSearchTerm(e.target.value)}
              className="flex-1 bg-white outline-none text-gray-700 placeholder-gray-400"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">Loading your tasks...</div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <CheckSquare size={48} className="mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500">No tasks assigned to you in active sprints</p>
            </div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <CheckSquare size={48} className="mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500">No tasks match your search</p>
            </div>
          </div>
        ) : (
          <div className="max-w-full mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {Object.entries(groupedTasks).map(([status, statusTasks]) => (
                <div 
                  key={status} 
                  className={`bg-white rounded-lg p-4 min-h-50 ${statusColors[status]}`}
                >
                  <h4 className="font-semibold text-gray-700 mb-4 pb-2 border-b flex items-center justify-between">
                    <span className="text-sm">{statusLabels[status]}</span>
                    <span className="bg-indigo-100 text-indigo-600 text-xs px-2 py-1 rounded-full font-medium">
                      {statusTasks.length}
                    </span>
                  </h4>
                  <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-hide">
  {statusTasks.length === 0 ? (
    <p className="text-sm text-gray-400 text-center py-4">
      No tasks
    </p>
  ) : (
    statusTasks.map((task) => (
      <TaskCard key={task.id} task={task} />
    ))
  )}
</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  </div>
);
};

export default MyTasks;