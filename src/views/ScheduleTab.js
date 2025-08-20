import React, { useState, useEffect } from 'react';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { Clock, Save } from 'lucide-react';
import { db, appId } from '../firebase/config';

const ScheduleTab = ({ userId, selectedDate, setMessage, setMessageType }) => {
  const [schedule, setSchedule] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId || !selectedDate) return;

    setLoading(true);
    const docRef = doc(db, `artifacts/${appId}/users/${userId}/dailySchedules`, selectedDate);

    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setSchedule(docSnap.data().hours || {});
        } else {
          const initialSchedule = {};
          for (let i = 0; i < 24; i++) {
            const hour = String(i).padStart(2, '0') + ':00';
            initialSchedule[hour] = '';
          }
          setSchedule(initialSchedule);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching schedule:", error);
        setMessage("Error loading schedule. Please try again.");
        setMessageType('error');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId, selectedDate, setMessage, setMessageType]);

  const handleScheduleChange = (hour, value) => {
    setSchedule((prev) => ({ ...prev, [hour]: value }));
  };

  const saveSchedule = async () => {
    if (!userId) {
      setMessage("User not authenticated. Please wait.");
      setMessageType('error');
      return;
    }
    if (!selectedDate) {
      setMessage("No date selected.");
      setMessageType('error');
      return;
    }

    try {
      setLoading(true);
      const docRef = doc(db, `artifacts/${appId}/users/${userId}/dailySchedules`, selectedDate);
      await setDoc(
        docRef,
        {
          date: selectedDate,
          userId,
          hours: schedule,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setMessage('✅ Schedule saved!');
      setMessageType('success');
    } catch (error) {
      console.error("Error saving schedule:", error);
      setMessage("Error saving schedule. Please try again.");
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00');

  return (
    <div className="p-6 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-3xl shadow-2xl border border-cyan-500/20 relative overflow-hidden animate-fadeIn">
      {/* Neon background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-pink-500/20 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <div className="sticky top-0 z-10 bg-gray-900/80 backdrop-blur-xl p-4 mb-6 flex justify-between items-center border-b border-gray-700">
        <h2 className="text-2xl font-bold text-cyan-400 flex items-center gap-2">
          <Clock className="w-6 h-6 text-pink-400" />
          Daily Schedule — <span className="text-pink-400">{selectedDate}</span>
        </h2>
        <button
          onClick={saveSchedule}
          disabled={loading}
          className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-pink-500 hover:to-cyan-500 disabled:opacity-50 text-white font-semibold py-2 px-5 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 animate-pulse-slow"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Saving...' : 'Save'}
        </button>
      </div>

      {/* Schedule */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-cyan-400 scrollbar-track-transparent">
        {hours.map((hour) => (
          <div
            key={hour}
            className="group flex items-center gap-4 p-3 bg-gray-800/60 hover:bg-gray-700/60 rounded-xl transition-all duration-300 transform hover:scale-[1.02] border border-gray-700 hover:border-cyan-400/50"
          >
            <span className="font-bold text-cyan-300 w-16 flex-shrink-0 text-sm">
              {hour}
            </span>
            <input
              type="text"
              placeholder="Enter your mission..."
              value={schedule[hour] || ''}
              onChange={(e) => handleScheduleChange(hour, e.target.value)}
              className="flex-grow px-3 py-2 bg-gray-900/50 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all text-sm text-white placeholder-gray-400"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScheduleTab;
