import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, User, FileText, CheckCircle, Clock, Edit2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ApiService from '../services/api';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';

const TaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTaskDetails();
  }, [id]);

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);
      const data = await ApiService.getTaskById(id);
      setTask(data);
    } catch (error) {
      console.error('Error fetching task details:', error);
      toast.error('Failed to load task details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const statusLabels = {
    READY_TO_START: 'Ready to Start',
    IN_DEV: 'In Development',
    IN_REVIEW: 'In Review',
    IN_QA: 'In QA',
    IN_UAT: 'In UAT',
    DONE: 'Done',
  };

  const statusColors = {
    READY_TO_START: 'bg-gray-100 text-gray-800 border-gray-300',
    IN_DEV: 'bg-blue-100 text-blue-800 border-blue-300',
    IN_REVIEW: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    IN_QA: 'bg-purple-100 text-purple-800 border-purple-300',
    IN_UAT: 'bg-orange-100 text-orange-800 border-orange-300',
    DONE: 'bg-green-100 text-green-800 border-green-300',
  };

  const canEdit = user && (
    user.userId === task?.assigneeId || 
    user.role === 'LEAD'
  );

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100 overflow-hidden">
        <Sidebar isOpen={sidebarOpen} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-gray-500">Loading task details...</div>
          </main>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex h-screen bg-gray-100 overflow-hidden">
        <Sidebar isOpen={sidebarOpen} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-500 text-lg">Task not found</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-5xl mx-auto">
            {/* Header Section */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-gray-800">{task.title}</h1>
                    <span className="text-sm text-gray-500">#{task.id}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${statusColors[task.status]}`}>
                      {statusLabels[task.status]}
                    </span>
                  </div>
                </div>
                {canEdit && (
                  <button
                    onClick={() => navigate(`/edit-task/${task.id}`, { state: { sprintId: task.sprintId } })}
                    className="flex items-center gap-2 px-4 py-2 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-lg transition-all duration-200 shadow hover:shadow-lg transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Edit2 size={18} />
                    Edit Task
                  </button>
                )}
              </div>
            </div>

            {/* Main Details */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FileText size={20} />
                Description
              </h2>
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {task.description}
              </p>
            </div>

            {/* Acceptance Criteria */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <CheckCircle size={20} />
                Acceptance Criteria
              </h2>
              {task.acceptanceCriteria ? (
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {task.acceptanceCriteria}
                </p>
              ) : (
                <p className="text-gray-400 italic">No acceptance criteria specified</p>
              )}
            </div>

            {/* Additional Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Additional Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Assignee */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <User size={20} className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Assigned To</p>
                    <p className="text-gray-800 font-semibold">{task.assigneeName}</p>
                  </div>
                </div>

                {/* Sprint ID */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-purple-50 rounded-lg">
                    <Calendar size={20} className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Sprint ID</p>
                    <p className="text-gray-800 font-semibold">#{task.sprintId}</p>
                  </div>
                </div>

                {/* Created At */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <Clock size={20} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Created At</p>
                    <p className="text-gray-800 font-semibold">{formatDate(task.createdAt)}</p>
                  </div>
                </div>

                {/* Updated At */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-orange-50 rounded-lg">
                    <Clock size={20} className="text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">Last Updated</p>
                    <p className="text-gray-800 font-semibold">{formatDate(task.updatedAt)}</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default TaskDetails;