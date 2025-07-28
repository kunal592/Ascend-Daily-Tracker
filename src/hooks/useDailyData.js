import { useState, useEffect } from 'react';
import { db, appId } from '../firebase/config'; // Example import
import { doc, onSnapshot } from 'firebase/firestore'; // Example import

// This custom hook centralizes data fetching logic for daily entries.
// It subscribes to real-time updates from Firestore for a specific user and date.

const useDailyData = (userId, selectedDate) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId || !selectedDate) {
      setLoading(false);
      // Clear data if userId or selectedDate is not available (e.g., user signed out)
      setData(null);
      return;
    }

    setLoading(true);
    setError(null);

    // Fetch data from Firestore for the specific daily entry
    const docRef = doc(db, `artifacts/${appId}/users/${userId}/dailyEntries`, selectedDate);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        // If the document exists, set the data
        setData(docSnap.data());
      } else {
        // If the document does not exist, set data to null or an empty object
        setData(null); // Or setData({}) depending on how you want to handle non-existent docs
      }
      setLoading(false);
    }, (err) => {
      // Handle any errors during data fetching
      console.error("Error fetching data in useDailyData hook:", err);
      setError(err);
      setLoading(false);
    });

    // Cleanup function: unsubscribe from the Firestore listener when the component unmounts
    // or when dependencies change.
    return () => unsubscribe();

  }, [userId, selectedDate]); // Dependencies: re-run effect if userId or selectedDate changes

  return { data, loading, error };
};

export default useDailyData;
