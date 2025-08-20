import React from 'react';
import { Droplet } from 'lucide-react';
import '../styles/WaterLevel.css'; // We'll put wave animation CSS here

const WaterLevel = ({ intake, handleWaterChange }) => {
  const maxIntake = 3700;
  const percentage = Math.min(100, (intake / maxIntake) * 100);

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 glass-bar flex items-center justify-center space-x-6 rounded-t-xl z-50 shadow-lg">
      
      {/* Water Circle with Wave Animation */}
      <div className="flex flex-col items-center">
        <div className="relative w-16 h-16 bg-blue-100 rounded-full overflow-hidden border-2 border-blue-400 shadow-md">
          <div
            className="wave"
            style={{
              bottom: `-${100 - percentage}%`
            }}
          ></div>
          <Droplet className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600 opacity-70" size={22} />
          <span className="absolute bottom-1 w-full text-center text-xs font-bold text-black">
            {Math.round(percentage)}%
          </span>
        </div>
        <p className="text-sm font-semibold text-black mt-1">{intake} ml</p>
      </div>

      {/* Buttons */}
      <div className="flex space-x-2">
        <button
          onClick={() => handleWaterChange(-250)}
          className="game-button p-2 bg-red-400 hover:bg-red-500 text-white rounded-full shadow-md transition duration-200 ease-in-out transform hover:scale-105"
          title="Remove 250ml"
        >
          -250ml
        </button>
        <button
          onClick={() => handleWaterChange(250)}
          className="game-button p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-md transition duration-200 ease-in-out transform hover:scale-105"
          title="Add 250ml"
        >
          +250ml
        </button>
      </div>

      {/* Developer Credit */}
      <div className="absolute bottom-1 right-3 text-xs text-gray-700 opacity-70">
        Developer - <span className="text-red-600 font-semibold">Kunal Daharwal</span>
      </div>
    </div>
  );
};

export default WaterLevel;
