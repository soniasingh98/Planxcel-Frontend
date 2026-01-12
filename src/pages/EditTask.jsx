import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Edit, User, FileText, CheckCircle } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ApiService from '../services/api';
import { useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchTasksBySprint } from '../store/taskSlice';
import toast from 'react-hot-toast';

const EditTask = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [teamMembers, setTeamMembers] = useState([]);
  const [sprintId, setSprintId] = useState(null);
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    acceptanceCriteria: '',
    status: 'READY_TO_START',
    assigneeId: '',
  });

  useEffect(() => {
    fetchTaskAndTeamData();
  }, [id]);

 const fetchTaskAndTeamData = async () => {
  try {
    setFetchingData(true);
    
    const task = await ApiService.getTaskById(id);
    setTaskData({
      title: task.title || '',
      description: task.description || '',
      acceptanceCriteria: task.acceptanceCriteria || '',
      status: task.status || 'READY_TO_START',
      assigneeId: task.assigneeId || '',
    });

    setSprintId(task.sprintId || location.state?.sprintId);

    const team = await ApiService.getMyTeam();
    
    const allMembers = [
      { ...team.lead, displayName: `${team.lead.username} (Lead)` },
      ...team.employees.map(emp => ({ 
        ...emp, 
        displayName: emp.username 
      }))
    ];
    
    setTeamMembers(allMembers);
  } catch (error) {
    console.error('Error fetching data:', error);
    toast.error('Failed to load task data. Please try again.');
    navigate(-1);
  } finally {
    setFetchingData(false);
  }
};
 const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    await ApiService.updateTask(id, taskData);
    
    if (sprintId) {
      await dispatch(fetchTasksBySprint(sprintId));
    }
    
    toast.success('Task updated successfully!');
    navigate(-1);
  } catch (error) {
    console.error('Error updating task:', error);
    toast.error('Failed to update task. Please try again.');
  } finally {
    setLoading(false);
  }
};
  if (fetchingData) {
    return (
      <div className="flex h-screen bg-gray-100 overflow-hidden">
        <Sidebar isOpen={sidebarOpen} />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-gray-500">Loading task data...</div>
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
          <div className="max-w-7xl mx-auto mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Edit Task</h1>
            <p className="text-gray-600 mt-1">
              Update task details
            </p>
          </div>

          <div className="max-w-7xl mx-auto">
            <form onSubmit={handleSubmit}>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="space-y-5">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Task Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={taskData.title}
                      onChange={(e) =>
                        setTaskData({ ...taskData, title: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Enter task title"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <FileText size={16} />
                      Description *
                    </label>
                    <textarea
                      required
                      value={taskData.description}
                      onChange={(e) =>
                        setTaskData({ ...taskData, description: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Describe the task"
                      rows="4"
                    />
                  </div>

                  {/* Acceptance Criteria */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <CheckCircle size={16} />
                      Acceptance Criteria
                    </label>
                    <textarea
                      value={taskData.acceptanceCriteria}
                      onChange={(e) =>
                        setTaskData({ ...taskData, acceptanceCriteria: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Define acceptance criteria"
                      rows="3"
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Status *
                    </label>
                    <select
                      value={taskData.status}
                      onChange={(e) =>
                        setTaskData({ ...taskData, status: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white"
                    >
                      <option value="READY_TO_START">Ready to Start</option>
                      <option value="IN_DEV">In Development</option>
                      <option value="IN_REVIEW">In Review</option>
                      <option value="IN_QA">In QA</option>
                      <option value="IN_UAT">In UAT</option>
                      <option value="DONE">Done</option>
                    </select>
                  </div>

                  {/* Assignee */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <User size={16} />
                      Assign To *
                    </label>
                    <select
                      required
                      value={taskData.assigneeId}
                      onChange={(e) =>
                        setTaskData({ ...taskData, assigneeId: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white"
                    >
                      <option value="">Select team member</option>
                      {teamMembers.map((member) => (
                        <option key={member.userId} value={member.userId}>
                          {member.displayName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-gray-200 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-all duration-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-8 py-2.5 bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 cursor-pointer disabled:hover:transform-none"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Updating Task...
                      </>
                    ) : (
                      <>
                        <Edit size={20} />
                        Update Task
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EditTask;