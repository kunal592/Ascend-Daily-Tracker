import { useEffect, useState } from "react";
import { 
  auth, 
  googleProvider, 
  initialAuthToken, 
  signInAnonymously, 
  signInWithCustomToken, 
  signInWithPopup, 
  onAuthStateChanged 
} from "../firebase/config";

export const useAuth = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const setupAuth = async () => {
      try {
        if (initialAuthToken && !auth.currentUser) {
          await signInWithCustomToken(auth, initialAuthToken);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth setup failed:", err);
      }
    };

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u ? { uid: u.uid, name: u.displayName || "Anonymous" } : null);
    });

    setupAuth();
    return () => unsub();
  }, []);

  const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

  return { user, signInWithGoogle };
};
