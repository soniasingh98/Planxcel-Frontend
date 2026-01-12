import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Edit2, Trash2 } from 'lucide-react';
import ConfirmDeleteModal from './ConfirmDeleteModal'
import ApiService from '../services/api';
import toast from 'react-hot-toast';

const TaskCard = ({ task }) => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const statusColors = {
    READY_TO_START: 'bg-gray-100 border-gray-300',
    IN_DEV: 'bg-blue-50 border-blue-300',
    IN_REVIEW: 'border-yellow-300',
    IN_QA: 'bg-purple-50 border-purple-300',
    IN_UAT: 'bg-orange-50 border-orange-300',
    DONE: 'bg-green-50 border-green-300',
  };

  // User can edit if they are the assignee or a LEAD
  const canEdit = user && (
    user.userId === task.assigneeId || 
    user.role === 'LEAD'
  );

  // Only LEAD can delete
  const canDelete = user && user.role === 'LEAD';

  // Handle card click - open in new tab
  const handleCardClick = () => {
    window.open(`/task/${task.id}`, '_blank');
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    navigate(`/edit-task/${task.id}`, { state: { sprintId: task.sprintId } });
  };

  const handleDelete = async () => {
    try {
      await ApiService.deleteTask(task.id);
      setShowDeleteModal(false);
      toast.success('Task deleted successfully!');
      window.location.reload();
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error('Failed to delete task. Please try again.');
    }
  };

  // Truncate description to 5-6 words
  const getTruncatedDescription = (text) => {
    if (!text) return '';
    const words = text.split(' ');
    if (words.length <= 6) return text;
    return words.slice(0, 6).join(' ') + '...';
  };

  return (
    <div
      onClick={handleCardClick}
      className={`p-4 rounded-lg border-l-4 ${
        statusColors[task.status] || 'bg-gray-50 border-gray-300'
      } shadow-sm hover:shadow-md transition mb-3 relative group cursor-pointer`}
    >
      {/* Edit and Delete Icons */}
      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {canEdit && (
          <button
            onClick={handleEdit}
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-all"
            title="Edit Task"
          >
            <Edit2 size={16} />
          </button>
        )}
        {canDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowDeleteModal(true);
            }}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all"
            title="Delete Task"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <h4 className="font-semibold text-gray-800 mb-2 pr-16">{task.title}</h4>
      <p className="text-sm text-gray-600 mb-3 wrap-break-word">{getTruncatedDescription(task.description)}</p>
      
     
      <p className="text-xs text-gray-500 mb-3 italic">
        #{task.id}
      </p>
      
      <div className="flex items-center justify-between text-xs">
        <span className="bg-white px-2 py-1 rounded border border-gray-200">
          {task.assigneeName}
        </span>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message="Are you sure you want to delete this task?"
        itemName={task.title}
      />
    </div>
  );
};

export default TaskCard;