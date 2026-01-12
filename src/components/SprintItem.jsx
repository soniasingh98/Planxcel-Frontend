import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ChevronDown, ChevronRight, Calendar, Edit, Trash2, Plus, Search } from 'lucide-react';
import { fetchTasksBySprint } from '../store/taskSlice';
import TaskCard from './TaskCard';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import ApiService from '../services/api';
import toast from 'react-hot-toast';

const SprintItem = ({ sprint }) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(() => {
    const expandedSprints = JSON.parse(sessionStorage.getItem('expandedSprints') || '{}');
    return expandedSprints[sprint.id] || false;
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskSearchTerm, setTaskSearchTerm] = useState('');
  const dispatch = useDispatch();
  const tasks = useSelector((state) => state.tasks.tasksBySprint[sprint.id] || []);
  const loading = useSelector((state) => state.tasks.loading[sprint.id]);
  const { user } = useSelector((state) => state.auth);

  // Fetch tasks when expanded
  useEffect(() => {
    if (expanded && !tasks.length) {
      dispatch(fetchTasksBySprint(sprint.id));
    }
  }, [expanded, sprint.id, dispatch, tasks.length]);

  const loadTasks = () => {
    const newExpanded = !expanded;
    setExpanded(newExpanded);
    
    if (newExpanded && !tasks.length) {
      dispatch(fetchTasksBySprint(sprint.id));
    }

    // Update sessionStorage with expanded state
    const expandedSprints = JSON.parse(sessionStorage.getItem('expandedSprints') || '{}');
    if (newExpanded) {
      expandedSprints[sprint.id] = true;
    } else {
      delete expandedSprints[sprint.id];
    }
    sessionStorage.setItem('expandedSprints', JSON.stringify(expandedSprints));
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    navigate(`/edit-sprint/${sprint.id}`);
  };

  const handleDelete = async () => {
  try {
    await ApiService.deleteSprint(sprint.id);
    setShowDeleteModal(false);
    toast.success('Sprint deleted successfully!');
    window.location.reload();
  } catch (error) {
    console.error('Error deleting sprint:', error);
    toast.error('Failed to delete sprint. Please try again.');
  }
};

  const handleAddTask = (e) => {
    e.stopPropagation();
    navigate('/create-task', { state: { sprintId: sprint.id } });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const filteredTasks = tasks.filter((t) =>
    t.id.toString().includes(taskSearchTerm)
  );

  const tasksByStatus = {
    READY_TO_START: filteredTasks.filter((t) => t.status === 'READY_TO_START'),
    IN_DEV: filteredTasks.filter((t) => t.status === 'IN_DEV'),
    IN_REVIEW: filteredTasks.filter((t) => t.status === 'IN_REVIEW'),
    IN_QA: filteredTasks.filter((t) => t.status === 'IN_QA'),
    IN_UAT: filteredTasks.filter((t) => t.status === 'IN_UAT'),
    DONE: filteredTasks.filter((t) => t.status === 'DONE'),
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
    READY_TO_START: 'border-t-4 border-t-gray-400',
    IN_DEV: 'border-t-4 border-t-blue-500',
    IN_REVIEW: 'border-t-4 border-t-yellow-500',
    IN_QA: 'border-t-4 border-t-purple-500',
    IN_UAT: 'border-t-4 border-t-orange-500',
    DONE: 'border-t-4 border-t-green-500',
  };

  return (
    <div className="mb-4">
      <button
        onClick={loadTasks}
        className="w-full bg-white hover:bg-gray-50 rounded-lg shadow-sm border border-gray-200 p-4 transition flex items-center justify-between group"
      >
        <div className="flex items-center gap-3 flex-1 text-left">
          {expanded ? (
            <ChevronDown size={20} className="text-gray-600" />
          ) : (
            <ChevronRight size={20} className="text-gray-600" />
          )}
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800 mb-1">{sprint.name}</h3>
            <div className="flex items-center gap-2 text-sm text-gray-600 flex-wrap">
              <Calendar size={14} />
              <span>
                {formatDate(sprint.startDate)} - {formatDate(sprint.endDate)}
              </span>
              <span
                className={`ml-2 px-2 py-0.5 rounded text-xs font-medium ${
                  sprint.status === 'STARTED'
                    ? 'bg-green-100 text-green-700'
                    : sprint.status === 'COMPLETED'
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {sprint.status}
              </span>
            </div>
          </div>
        </div>

        {user?.role === 'LEAD' && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleEdit}
              className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
              title="Edit Sprint"
            >
              <Edit size={20} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteModal(true);
              }}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
              title="Delete Sprint"
            >
              <Trash2 size={20} />
            </button>
          </div>
        )}
      </button>

      {expanded && (
        <div className="mt-4 bg-gray-50 rounded-lg p-4">
          <div className="mb-4 flex items-center gap-4 justify-between">
            {/* Task Search Box */}
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-gray-300 shadow-sm">
              <Search size={16} className="text-gray-400" />
              <input
                type="text"
                placeholder="Task ID..."
                value={taskSearchTerm}
                onChange={(e) => setTaskSearchTerm(e.target.value)}
                className="bg-white outline-none text-gray-700 placeholder-gray-400 w-20 text-sm"
              />
            </div>
            {/* Add Task Button - Only visible to LEAD */}
            {user?.role === 'LEAD' && (
              <button
                onClick={handleAddTask}
                className="flex items-center gap-2 px-4 py-2 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 cursor-pointer"
              >
                <Plus size={18} />
                Add Task
              </button>
            )}
            {!user?.role === 'LEAD' && <div />}
            
            
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No tasks in this sprint</div>
          ) : filteredTasks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No tasks match your search</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {Object.entries(tasksByStatus).map(([status, statusTasks]) => (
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
                      <p className="text-sm text-gray-400 text-center py-4">No tasks</p>
                    ) : (
                      statusTasks.map((task) => <TaskCard key={task.id} task={task} />)
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Sprint"
        message="Are you sure you want to delete this sprint?"
        itemName={sprint.name}
      />
    </div>
  );
};

export default SprintItem;