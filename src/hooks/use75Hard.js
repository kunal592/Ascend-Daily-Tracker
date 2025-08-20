// src/hooks/use75Hard.js
import { useState, useEffect } from "react";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { db, appId } from "../firebase/config";

export const use75Hard = (userId) => {
  // -------------------- State --------------------
  const [series, setSeries] = useState([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [consecutiveMisses, setConsecutiveMisses] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [todayIndex, setTodayIndex] = useState(null);

  // NEW: milestones + badges
  const [milestones, setMilestones] = useState([]);
  const [unlockedBadges, setUnlockedBadges] = useState([]);

  // -------------------- Firestore Listener --------------------
  useEffect(() => {
    if (!userId) return;

    const ref = doc(db, `artifacts/${appId}/users/${userId}/challenge`, "progress");

    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const raw = snap.data()?.days || [];
        setSeries(raw);

        // Count completed
        const completed = raw.filter((d) => d.completed).length;
        setCompletedCount(completed);

        // Current streak (continuous completed from end)
        let streak = 0;
        for (let i = raw.length - 1; i >= 0; i--) {
          if (raw[i].completed) streak++;
          else break;
        }
        setCurrentStreak(streak);

        // Consecutive misses (continuous missed from end)
        let misses = 0;
        for (let i = raw.length - 1; i >= 0; i--) {
          if (!raw[i].completed) misses++;
          else break;
        }
        setConsecutiveMisses(misses);

        // Milestones
        const milestoneDays = [7, 30, 50, 75];
        const reached = milestoneDays.filter((day) => completed >= day);
        setMilestones(reached);

        // Badges unlocked
        const badges = reached.map((day) => {
          if (day === 7) return "🔥 One Week Warrior";
          if (day === 30) return "⚡ 30-Day Beast";
          if (day === 50) return "💪 Halfway Legend";
          if (day === 75) return "🏆 Ultimate Finisher";
          return "";
        });
        setUnlockedBadges(badges);
      } else {
        // Reset state if no progress doc
        setSeries([]);
        setCompletedCount(0);
        setCurrentStreak(0);
        setConsecutiveMisses(0);
        setMilestones([]);
        setUnlockedBadges([]);
      }
    });

    return () => unsub();
  }, [userId]);

  // -------------------- Actions --------------------
  const markTodayDone = async () => {
    if (!userId) return;
    const ref = doc(db, `artifacts/${appId}/users/${userId}/challenge`, "progress");

    const updated = [...series];
    const today = new Date().toISOString().split("T")[0];

    const index = updated.findIndex((d) => d.date === today);
    if (index >= 0) {
      updated[index].completed = true;
    } else {
      updated.push({ day: updated.length + 1, completed: true, date: today });
    }

    await setDoc(ref, { days: updated }, { merge: true });
  };

  const restartChallenge = async () => {
    if (!userId) return;
    const ref = doc(db, `artifacts/${appId}/users/${userId}/challenge`, "progress");
    await setDoc(ref, { days: [] });
  };

  // -------------------- Return API --------------------
 return {
  series,
  currentStreak,
  consecutiveMisses,
  completedCount,
  todayIndex,
  milestones,
  unlockedBadges,
  markTodayDone,
  restartChallenge,
};

};
