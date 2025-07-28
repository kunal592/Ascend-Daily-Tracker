import React from 'react';

const BrutalDisclaimerModal = ({ onAccept }) => {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-90 flex items-center justify-center z-[100] animate-fade-in">
      <div className="relative p-8 rounded-xl shadow-2xl bg-red-900 border-4 border-red-700 max-w-2xl w-full text-center text-white animate-scale-in">
        <h1 className="text-5xl font-extrabold text-red-300 mb-6 drop-shadow-lg">
          ATTENTION, PATHETIC MORTAL.
        </h1>
        <p className="text-2xl font-bold mb-8 leading-relaxed">
          This is not a game. This is not a diary for your convenient fictions.
          Every entry you make here is a cold, hard truth you either face or flee.
          <br /><br />
          **DO NOT CHEAT YOURSELF.**
          <br /><br />
          The only person you betray is the future version of you,
          who will look back at this fabricated progress and realize
          they built their ambition on a foundation of lies.
          <br /><br />
          Your failures, your laziness, your excuses – log them. Own them.
          Only then can you actually *change* them.
          <br /><br />
          **If you lie here, you lie to your own damn potential.**
          <br /><br />
          Proceed only if you are ready to confront the brutal, unvarnished truth of your daily existence.
        </p>
        <button
          onClick={onAccept}
          className="mt-8 px-8 py-4 bg-red-600 hover:bg-red-700 text-white text-2xl font-bold rounded-lg shadow-xl transition duration-300 ease-in-out transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-red-500 focus:ring-opacity-75"
        >
          I ACCEPT THIS BRUTAL TRUTH
        </button>
      </div>
    </div>
  );
};

export default BrutalDisclaimerModal;
