import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { Target } from 'lucide-react';
import { db, appId } from '../firebase/config';
import '../styles/GoalTab.css'; // Import custom styles for glowing effects

const GoalsTab = ({ userId, setMessage, setMessageType }) => {
  const [goals, setGoals] = useState([]);
  const [newGoal, setNewGoal] = useState({ category: '', target: '', unit: '' });

  useEffect(() => {
    if (!userId) return;
    const goalsRef = collection(db, `artifacts/${appId}/users/${userId}/goals`);
    const unsubscribe = onSnapshot(goalsRef, (snapshot) => {
      const fetchedGoals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setGoals(fetchedGoals);
    }, (error) => {
      console.error("Error fetching goals:", error);
      setMessage("Error loading goals. Please try again.");
      setMessageType('error');
    });
    return () => unsubscribe();
  }, [userId, setMessage, setMessageType]);

  const handleAddGoal = async () => {
    if (!userId || !newGoal.category || !newGoal.target || !newGoal.unit) {
      setMessage("Please fill all goal fields.");
      setMessageType('error');
      return;
    }
    try {
      const goalsRef = collection(db, `artifacts/${appId}/users/${userId}/goals`);
      await setDoc(doc(goalsRef), { ...newGoal, createdAt: new Date().toISOString() });
      setNewGoal({ category: '', target: '', unit: '' });
      setMessage("Goal added successfully!");
      setMessageType('success');
    } catch (error) {
      console.error("Error adding goal:", error);
      setMessage("Error adding goal. Please try again.");
      setMessageType('error');
    }
  };

  const handleDeleteGoal = async (goalId) => {
    if (!userId) return;
    try {
      const goalDocRef = doc(db, `artifacts/${appId}/users/${userId}/goals`, goalId);
      await deleteDoc(goalDocRef);
      setMessage("Goal deleted successfully!");
      setMessageType('success');
    } catch (error) {
      console.error("Error deleting goal:", error);
      setMessage("Error deleting goal. Please try again.");
      setMessageType('error');
    }
  };

  return (
    <div className="relative rounded-3xl p-[2px] glowing-border">
      <div className="p-6 bg-gradient-to-br from-yellow-100/40 to-white/20 backdrop-blur-xl rounded-3xl shadow-2xl animate-fade-in">
        <h2 className="text-2xl font-bold text-yellow-900 mb-6 flex items-center gap-3 drop-shadow-sm">
          <Target className="w-7 h-7 text-yellow-700" />
          Your Goals
        </h2>

        {/* Add New Goal Section */}
        <div className="mb-8 p-6 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl shadow-lg">
          <h3 className="text-lg font-semibold text-white drop-shadow mb-4">Add New Goal</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <input
              type="text"
              placeholder="Category (e.g., Exercise)"
              value={newGoal.category}
              onChange={(e) => setNewGoal(prev => ({ ...prev, category: e.target.value }))}
              className="border border-white/20 bg-white/20 backdrop-blur-md rounded-lg py-2 px-3 text-gray-900 placeholder-gray-600 focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50 transition-all duration-200"
            />
            <input
              type="number"
              placeholder="Target (e.g., 100)"
              value={newGoal.target}
              onChange={(e) => setNewGoal(prev => ({ ...prev, target: e.target.value }))}
              className="border border-white/20 bg-white/20 backdrop-blur-md rounded-lg py-2 px-3 text-gray-900 placeholder-gray-600 focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50 transition-all duration-200"
            />
            <input
              type="text"
              placeholder="Unit (e.g., mins/week)"
              value={newGoal.unit}
              onChange={(e) => setNewGoal(prev => ({ ...prev, unit: e.target.value }))}
              className="border border-white/20 bg-white/20 backdrop-blur-md rounded-lg py-2 px-3 text-gray-900 placeholder-gray-600 focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50 transition-all duration-200"
            />
          </div>
          <button
            onClick={handleAddGoal}
            className="w-full bg-yellow-500/80 hover:bg-yellow-500 text-white font-semibold py-2 px-4 rounded-lg shadow-md backdrop-blur-sm transition-all duration-200 ease-in-out transform hover:scale-[1.03]"
          >
            Add Goal
          </button>
        </div>

        {/* Current Goals */}
        <div className="p-6 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl shadow-lg">
          <h3 className="text-lg font-semibold text-red drop-shadow mb-4">Current Goals</h3>
          {goals.length === 0 ? (
            <p className="text-gray-400 italic">No goals set yet. Add one above!</p>
          ) : (
            <ul className="space-y-3">
              {goals.map(goal => (
                <li
                  key={goal.id}
                  className="goal-card flex justify-between items-center p-4 border border-white/20 rounded-lg bg-white/10 backdrop-blur-md transition-all duration-300 shadow-sm"
                >
                  <p className="text-white drop-shadow-sm">
                    <span className="font-semibold">{goal.category}:</span> Target {goal.target} {goal.unit}
                  </p>
                  <button
                    onClick={() => handleDeleteGoal(goal.id)}
                    className="p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-full transition-transform duration-200 transform hover:scale-110 backdrop-blur-sm"
                    title="Delete Goal"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"
                         viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                         className="lucide lucide-trash-2">
                      <path d="M3 6h18"/>
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                      <line x1="10" x2="10" y1="11" y2="17"/>
                      <line x1="14" x2="14" y1="11" y2="17"/>
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default GoalsTab;
