import React, { useState, useEffect } from 'react';
import { Calendar, Search } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import SprintItem from '../components/SprintItem';
import ApiService from "../services/api";

const ActiveSprints = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSprints, setActiveSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchActiveSprints();
  }, []);

  const fetchActiveSprints = async () => {
    try {
      setLoading(true);
      const data = await ApiService.getActiveSprints();
      setActiveSprints(data);
    } catch (error) {
      console.error('Error fetching active sprints:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSprints = activeSprints.filter((sprint) =>
    sprint.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto mb-6">
            <div className="mb-4">
              <h1 className="text-3xl font-bold text-gray-800">Active Sprints</h1>
              <p className="text-gray-600 mt-2">
                View all currently active sprints
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-lg shadow-sm border border-gray-200">
              <Search size={20} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search sprints by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 bg-white outline-none text-gray-700 placeholder-gray-400"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500">Loading active sprints...</div>
            </div>
          ) : activeSprints.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Calendar size={48} className="mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500">No active sprints available</p>
              </div>
            </div>
          ) : filteredSprints.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <Calendar size={48} className="mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500">No sprints match your search</p>
              </div>
            </div>
          ) : (
            <div className="max-w-7xl mx-auto">
              {filteredSprints.map((sprint) => (
                <SprintItem key={sprint.id} sprint={sprint} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ActiveSprints;