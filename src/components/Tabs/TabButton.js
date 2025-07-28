import React from 'react';

const TabButton = ({ icon, label, active, onClick }) => (
  <button
    className={`flex flex-col items-center p-2 rounded-lg transition-all duration-300 ease-in-out flex-shrink-0 md:flex-grow ${
      active ? 'bg-indigo-500 text-white shadow-md transform scale-105' : 'text-gray-600 hover:bg-gray-200 hover:scale-105'
    }`}
    onClick={onClick}
  >
    {icon}
    <span className="text-xs mt-1">{label}</span>
  </button>
);

export default TabButton;
