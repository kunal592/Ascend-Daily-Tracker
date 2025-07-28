import React from 'react';
import { Droplet } from 'lucide-react';

const WaterLevel = ({ intake, handleWaterChange }) => {
  const maxIntake = 3700; // Changed max intake to 3700ml
  const percentage = Math.min(100, (intake / maxIntake) * 100);
  const waterColor = `hsl(200, 70%, ${50 + (percentage / 200 * 50)}%)`; // Adjust lightness based on level

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white p-4 shadow-lg flex items-center justify-center space-x-4 rounded-t-xl z-50">
      <div className="flex flex-col items-center">
        <div className="relative w-16 h-16 bg-blue-100 rounded-full overflow-hidden border-2 border-blue-400">
          <div
            className="absolute bottom-0 left-0 w-full rounded-b-full transition-all duration-700 ease-out" // Smoother transition
            style={{ height: `${percentage}%`, backgroundColor: waterColor }}
          ></div>
          <Droplet className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600 opacity-70" size={24} />
        </div>
        <p className="text-sm font-semibold text-gray-700 mt-1">{intake} ml</p>
      </div>
      <div className="flex space-x-2">
        <button
          onClick={() => handleWaterChange(-250)}
          className="p-2 bg-red-400 hover:bg-red-500 text-white rounded-full shadow-md transition duration-200 ease-in-out transform hover:scale-105"
          title="Remove 250ml"
        >
          -250ml
        </button>
        <button
          onClick={() => handleWaterChange(250)}
          className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-md transition duration-200 ease-in-out transform hover:scale-105"
          title="Add 250ml"
        >
          +250ml
        </button>
      </div>
    </div>
  );
};

export default WaterLevel;
