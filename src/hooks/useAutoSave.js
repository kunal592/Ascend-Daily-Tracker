import { useRef } from "react";

export const useAutoSave = (callback, delay = 800) => {
  const timer = useRef(null);

  const scheduleSave = (...args) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      callback(...args);
    }, delay);
  };

  return scheduleSave;
};
