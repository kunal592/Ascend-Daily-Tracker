import React from 'react';

const BrutalDisclaimerModal = ({ onAccept }) => {
  return (
   <div className="fixed inset-0 bg-gray-900 bg-opacity-90 flex items-center justify-center z-[100] animate-fade-in">
  <div className="relative p-6 rounded-xl shadow-2xl bg-red-900 border-4 border-red-700 max-w-md w-full flex flex-col items-center justify-center text-center text-white animate-scale-in">
    <h1 className="text-3xl font-extrabold text-red-300 mb-4 drop-shadow-lg sm:text-4xl">
      ATTENTION, PATHETIC MORTAL.
    </h1>
    <p className="text-sm font-bold mb-6 leading-relaxed sm:text-base md:text-lg max-h-[60vh] overflow-y-auto px-2">
      This is not a game. This is not a diary for your convenient fictions...
      <br /><br />
      **DO NOT CHEAT YOURSELF.**
      <br /><br />
      Your failures, your laziness, your excuses – log them. Own them.
      <br /><br />
      **If you lie here, you lie to your own damn potential.**
    </p>
    <button
      onClick={onAccept}
      className="mt-4 px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-lg font-bold rounded-lg shadow-xl transition transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-red-500 focus:ring-opacity-75"
    >
      I ACCEPT THIS BRUTAL TRUTH
    </button>
  </div>
</div>

  );
};

export default BrutalDisclaimerModal;
