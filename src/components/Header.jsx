import React from 'react';
import { Menu, X } from 'lucide-react';

const Header = ({ sidebarOpen, setSidebarOpen }) => {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0">
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="p-2 hover:bg-gray-100 rounded-lg transition"
      >
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      <h2 className="text-xl font-semibold text-gray-800">Minimal Sprint Board</h2>
      <div className="w-10"></div>
    </header>
  );
};

export default Header;