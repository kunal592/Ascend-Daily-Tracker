import React, { createContext, useContext, useState } from "react";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [dailyEntry, setDailyEntry] = useState({});
  const [challengeOpen, setChallengeOpen] = useState(false);

  return (
    <AppContext.Provider value={{ user, setUser, dailyEntry, setDailyEntry, challengeOpen, setChallengeOpen }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
