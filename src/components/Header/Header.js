import React from 'react';
import { LogOut, User, BarChart2, Target } from 'lucide-react';

const Header = ({ userId, handleSignOut, setActiveTab, activeTab, userName }) => { // Added userName prop
  return (
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center space-x-2">
        {/* Logo */}
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" fill="#6366F1" stroke="#4F46E5" strokeWidth="1.5" strokeLinejoin="round"/>
          <path d="M12 7.5L17 10L12 12.5L7 10L12 7.5Z" fill="#818CF8" stroke="#6366F1" strokeWidth="1.5" strokeLinejoin="round"/>
          <path d="M12 12.5L17 10V17L12 19.5L7 17V10L12 12.5Z" fill="#A78BFA" stroke="#8B5CF6" strokeWidth="1.5" strokeLinejoin="round"/>
        </svg>
        <h1 className="text-3xl font-bold text-gray-800">Ascend</h1>
      </div>

      {/* User Info and Action Buttons */}
      <div className="flex items-center space-x-4">
        {/* Visuals Button in Header */}
        <button
          onClick={() => setActiveTab('visuals')}
          className={`flex items-center p-2 rounded-lg transition-all duration-300 ease-in-out ${
            activeTab === 'visuals' ? 'bg-indigo-500 text-white shadow-md transform scale-105' : 'text-gray-600 hover:bg-gray-200 hover:scale-105'
          }`}
          title="View Visuals"
        >
          <BarChart2 className="w-5 h-5" />
          <span className="ml-1 text-sm font-medium hidden sm:inline">Visuals</span>
        </button>

        {/* Goals Button in Header */}
        <button
          onClick={() => setActiveTab('goals')}
          className={`flex items-center p-2 rounded-lg transition-all duration-300 ease-in-out ${
            activeTab === 'goals' ? 'bg-indigo-500 text-white shadow-md transform scale-105' : 'text-gray-600 hover:bg-gray-200 hover:scale-105'
          }`}
          title="Set Goals"
        >
          <Target className="w-5 h-5" />
          <span className="ml-1 text-sm font-medium hidden sm:inline">Goals</span>
        </button>

        {/* Profile and Sign Out */}
        <div className="flex items-center text-gray-600">
          <User className="w-5 h-5 mr-1 text-gray-500" />
          <span className="text-sm font-medium">{userName || (userId ? userId.substring(0, 6) + '...' : 'Guest')}</span> {/* Display user name */}
        </div>
        <button
          onClick={handleSignOut}
          className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-md transition duration-200 ease-in-out transform hover:scale-105"
          title="Sign Out"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Header;
