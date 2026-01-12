import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle, PlusSquare } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ApiService from '../services/api';
import toast from 'react-hot-toast';

const CreateSprint = () => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [sprintData, setSprintData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    status: 'BACKLOG',
  });

  const handleStartDateChange = (e) => {
    const startDate = e.target.value;
    setSprintData({ ...sprintData, startDate });

    // Calculate end date as 2 weeks (14 days) after start date
    if (startDate) {
      const start = new Date(startDate);
      const end = new Date(start.getTime() + 14 * 24 * 60 * 60 * 1000);
      
      // Format the end date to match datetime-local format (YYYY-MM-DDTHH:mm)
      const endDateString = end.toISOString().slice(0, 16);
      setSprintData((prev) => ({ ...prev, endDate: endDateString }));
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    await ApiService.createSprint(sprintData);
    toast.success('Sprint created successfully!');
    navigate('/');
  } catch (error) {
    console.error('Error creating sprint:', error);
    toast.error('Failed to create sprint. Please try again.');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto mb-4">
            <h1 className="text-3xl font-bold text-gray-800">Create Sprint</h1>
            <p className="text-gray-600 mt-1">
              Set up a new sprint for your team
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
                      onChange={handleStartDateChange}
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

                <div className="mt-6 pt-5 border-t border-gray-200 flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-8 py-2.5 bg-linear-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-700 hover:via-indigo-700 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 cursor-pointer disabled:hover:translform-none"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Creating Sprint...
                      </>
                    ) : (
                      <>
                        <PlusSquare size={20} />
                        Create Sprint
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

export default CreateSprint;