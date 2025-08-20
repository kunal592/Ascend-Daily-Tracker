import { useEffect, useState } from "react";
import { db, appId } from "../firebase/config";
import { doc, onSnapshot } from "firebase/firestore";

export const useDailyEntry = (userId, selectedDate) => {
  const [dailyEntry, setDailyEntry] = useState(null);

  useEffect(() => {
    if (!userId || !selectedDate) return;

    const ref = doc(db, `artifacts/${appId}/users/${userId}/dailyEntries`, selectedDate);
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) setDailyEntry(snap.data());
      else setDailyEntry(null);
    });

    return () => unsub();
  }, [userId, selectedDate]);

  return { dailyEntry, setDailyEntry };
};
