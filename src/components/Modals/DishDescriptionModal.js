import React from 'react';

const DishDescriptionModal = ({ show, onClose, description }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
      <div className="relative p-6 rounded-lg shadow-xl bg-white max-w-md w-full text-center animate-scale-in">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Dish Details</h3>
        <p className="text-gray-700 mb-6 text-left whitespace-pre-wrap">{description}</p>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors duration-300 transform hover:scale-105"
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default DishDescriptionModal;
