import React, { useState } from 'react';

const CopyFromPastDayModal = ({ show, onClose, onCopy }) => {
  const [copyDate, setCopyDate] = useState('');

  const handleCopyClick = () => {
    if (copyDate) {
      onCopy(copyDate);
      onClose();
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
      <div className="relative p-6 rounded-lg shadow-xl bg-white max-w-sm w-full text-center animate-scale-in">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Copy Entries From Past Day</h3>
        <label htmlFor="copy-date-picker" className="block text-gray-700 text-sm font-bold mb-2">
          Select Date to Copy From:
        </label>
        <input
          type="date"
          id="copy-date-picker"
          value={copyDate}
          onChange={(e) => setCopyDate(e.target.value)}
          className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-blue-500 mb-4"
        />
        <div className="flex justify-around space-x-4">
          <button
            onClick={handleCopyClick}
            className="flex-grow px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors duration-300 transform hover:scale-105"
          >
            Copy
          </button>
          <button
            onClick={onClose}
            className="flex-grow px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors duration-300 transform hover:scale-105"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default CopyFromPastDayModal;
