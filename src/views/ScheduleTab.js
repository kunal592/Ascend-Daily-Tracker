import React, { useState, useEffect } from 'react';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { Clock } from 'lucide-react';
import { db, appId } from '../firebase/config'; // Import db and appId

const ScheduleTab = ({ userId, selectedDate, setMessage, setMessageType }) => {
  const [schedule, setSchedule] = useState({}); // { "08:00": "Wake up", "09:00": "Work on Project X" }

  useEffect(() => {
    if (!userId) return;
    const docRef = doc(db, `artifacts/${appId}/users/${userId}/dailySchedules`, selectedDate);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setSchedule(docSnap.data().hours || {});
      } else {
        // Initialize with empty schedule for all 24 hours
        const initialSchedule = {};
        for (let i = 0; i < 24; i++) {
          const hour = String(i).padStart(2, '0') + ':00';
          initialSchedule[hour] = '';
        }
        setSchedule(initialSchedule);
      }
    }, (error) => {
      console.error("Error fetching schedule:", error);
      setMessage("Error loading schedule. Please try again.");
      setMessageType('error');
    });
    return () => unsubscribe();
  }, [userId, selectedDate, setMessage, setMessageType]);

  const handleScheduleChange = (hour, value) => {
    setSchedule(prev => ({ ...prev, [hour]: value }));
  };

  const saveSchedule = async () => {
    if (!userId) {
      setMessage("User not authenticated. Please wait.");
      setMessageType('error');
      return;
    }
    try {
      const docRef = doc(db, `artifacts/${appId}/users/${userId}/dailySchedules`, selectedDate);
      await setDoc(docRef, { date: selectedDate, userId: userId, hours: schedule }, { merge: true });
      setMessage('Schedule saved successfully!');
      setMessageType('success');
    } catch (error) {
      console.error("Error saving schedule:", error);
      setMessage("Error saving schedule. Please try again.");
      setMessageType('error');
    }
  };

  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00');

  return (
    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 animate-fade-in">
      <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
        <Clock className="w-6 h-6 mr-2 text-gray-600" />
        Daily Schedule for {selectedDate}
      </h2>

      <div className="space-y-3 mb-6">
        {hours.map(hour => (
          <div key={hour} className="flex items-center gap-3 p-2 bg-white rounded-lg shadow-sm">
            <span className="font-semibold text-gray-700 w-16 flex-shrink-0">{hour}</span>
            <input
              type="text"
              placeholder="What to do?"
              value={schedule[hour] || ''}
              onChange={(e) => handleScheduleChange(hour, e.target.value)}
              className="shadow-sm appearance-none border rounded-lg py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline flex-grow transition duration-200"
            />
          </div>
        ))}
      </div>

      <button
        onClick={saveSchedule}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg shadow-xl transition duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:shadow-outline text-lg"
      >
        Save Schedule
      </button>
    </div>
  );
};

export default ScheduleTab;
