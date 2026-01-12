import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, CheckCircle, Edit } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ApiService from '../services/api';
import toast from 'react-hot-toast';

const EditSprint = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [sprintData, setSprintData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    status: '',
  });

  useEffect(() => {
    fetchSprintData();
  }, [id]);

const fetchSprintData = async () => {
  try {
    setFetchingData(true);
    const data = await ApiService.getSprintById(id);
    
    const formatDateForInput = (dateString) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    setSprintData({
      name: data.name || '',
      description: data.description || '',
      startDate: formatDateForInput(data.startDate),
      endDate: formatDateForInput(data.endDate),
      status: data.status || 'BACKLOG',
    });
  } catch (error) {
    console.error('Error fetching sprint data:', error);
    toast.error('Failed to load sprint data. Please try again.');
    navigate(-1);
  } finally {
    setFetchingData(false);
  }
};
 const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    await ApiService.updateSprint(id, sprintData);
    toast.success('Sprint updated successfully!');
    navigate(-1);
  } catch (error) {
    console.error('Error updating sprint:', error);
    toast.error('Failed to update sprint. Please try again.');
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
            <div className="text-gray-500">Loading sprint data...</div>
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
          <div className="max-w-7xl mx-auto mb-4">
            <h1 className="text-3xl font-bold text-gray-800">Edit Sprint</h1>
            <p className="text-gray-600 mt-1">
              Update sprint details
            </p>
          </div>

          <div className="max-w-7xl mx-auto">
            <form onSubmit={handleSubmit}>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Sprint Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={sprintData.name}
                      onChange={(e) =>
                        setSprintData({ ...sprintData, name: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="e.g., Sprint 1, Q1 Sprint, Feature Development Sprint"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Calendar size={16} />
                      Start Date *
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={sprintData.startDate}
                      onChange={(e) =>
                        setSprintData({ ...sprintData, startDate: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Calendar size={16} />
                      End Date *
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={sprintData.endDate}
                      onChange={(e) =>
                        setSprintData({ ...sprintData, endDate: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <CheckCircle size={16} />
                      Status *
                    </label>
                    <select
                      value={sprintData.status}
                      onChange={(e) =>
                        setSprintData({ ...sprintData, status: e.target.value })
                      }
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition bg-white"
                    >
                      <option value="BACKLOG">Backlog</option>
                      <option value="STARTED">Started</option>
                      <option value="COMPLETED">Completed</option>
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
                        Updating Sprint...
                      </>
                    ) : (
                      <>
                        <Edit size={20} />
                        Update Sprint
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

export default EditSprint;