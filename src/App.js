import React, { useState, useEffect, useCallback, useRef } from 'react';
import toast, { Toaster } from "react-hot-toast";

// -------------------- React & Firebase Core --------------------
// -------------------- Firebase Config (Single Source of Truth) --------------------
import {
  auth,
  db,
  appId,
  initialAuthToken,
  googleProvider,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  signOut,
  doc,
  setDoc,
  onSnapshot,
  collection,
  query,
  where,
  getDocs,
  getDoc,
  signInWithPopup
} from './firebase/config.js';


import { calculateOverallScore } from './utils/calculations';

// Modals
import MessageModal from './components/Modals/MessageModal';
import CopyFromPastDayModal from './components/Modals/CopyFromPastDayModal';
import BrutalDisclaimerModal from './components/Modals/BrutalDisclaimerModal';
import DishDescriptionModal from './components/Modals/DishDescriptionModal';
import ChallengeModal from './components/Modals/ChallengeModal.js';

// Tabs / Views
import Header from './components/Header/Header';
import TabButton from './components/Tabs/TabButton';
import CategorySection from './components/CategorySections/CategorySection';
import WaterLevel from './components/WaterLevel';
import DailySummaryDisplay from './components/Dashboard/DailySummaryDisplay';
import VisualsTab from './views/VisualsTab';
import GoalsTab from './views/GoalsTab';
import ScheduleTab from './views/ScheduleTab';

// Hooks
import { use75Hard } from './hooks/use75Hard.js';

// Icons
import { Swords, Home, Dumbbell, Utensils, Code, DollarSign, ListTodo, PlusCircle, Clock, Copy } from 'lucide-react';


const App = () => {
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState(null); // New state for user display name
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD
  const [activeTab, setActiveTab] = useState('home'); // State for active tab
  const [activeExerciseSubTab, setActiveExerciseSubTab] = useState('custom'); // New state for Exercise sub-tabs
  const [dailyEntry, setDailyEntry] = useState({
    exercise: [],
    work: [],
    food: [],
    projects: [],
    moneySpent: [],
    todo: [],
    wealth: [],
    codeTasks: [],
    reflection: '',
    waterIntake: 0,
    bodyWeight: '', // New state for body weight
    fitnessGoal: '', // New state for fitness goal (bulking, cutting, leanGains)
    dietaryPreference: '', // New state for dietary preference (veg, non-veg)
    dietPlan: {}, // New state to store the 7-day diet plan
  });
  const [currentDayEntries, setCurrentDayEntries] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [prevMonthlySummary, setPrevMonthlySummary] = useState(null);
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [isSummaryCollapsed, setIsSummaryCollapsed] = useState(true); // State for summary collapse
  const [isNutritionPlannerCollapsed, setIsNutritionPlannerCollapsed] = useState(true); // New state for nutrition planner collapse

  const [showDishDescriptionModal, setShowDishDescriptionModal] = useState(false); // New state for dish description modal
  const [selectedDishDescription, setSelectedDishDescription] = useState(''); // New state for dish description content


// -------------------- 75-Hard State --------------------
const [challengeOpen, setChallengeOpen] = useState(false);

const {
  series,
  currentStreak,
  completedCount,
  consecutiveMisses,
  todayIndex, 
  milestones,
  unlockedBadges,
  markTodayDone,
  restartChallenge,
} = use75Hard(userId);




const [challengeData, setChallengeData] = useState([]);

useEffect(() => {
  if (!userId) return;
  const ref = doc(db, `artifacts/${appId}/users/${userId}/challenge`, 'progress');
  const unsub = onSnapshot(ref, (snap) => {
    if (snap.exists()) {
      const raw = snap.data()?.days || [];
      const normalized = raw.map((d) => ({
        day: d.day,
        completed: typeof d.completed === 'boolean' ? d.completed : !!d.done,
        date: d.date || null
      }));
      setChallengeData(normalized);
    } else {
      setChallengeData([]); // no doc yet
    }
  });
  return () => unsub();
}, [userId]);

  // Ref for auto-save debounce
  const autoSaveTimerRef = useRef(null);

  // Define Push/Pull/Legs workout templates
  const workoutTemplates = {
    push: [
      { type: 'Barbell Bench Press', duration: 45, intensity: 4, weight: 60, status: 'Pending' },
      { type: 'Overhead Press (Dumbbell)', duration: 30, intensity: 3, weight: 30, status: 'Pending' },
      { type: 'Triceps Pushdown (Cable)', duration: 20, intensity: 3, weight: 20, status: 'Pending' },
      { type: 'Lateral Raises (Dumbbell)', duration: 15, intensity: 2, weight: 10, status: 'Pending' },
      { type: 'Incline Dumbbell Press', duration: 35, intensity: 4, weight: 25, status: 'Pending' },
    ],
    pull: [
      { type: 'Pull-ups', duration: 30, intensity: 4, weight: 0, status: 'Pending' },
      { type: 'Barbell Rows', duration: 40, intensity: 4, weight: 50, status: 'Pending' },
      { type: 'Bicep Curls (Barbell)', duration: 25, intensity: 3, weight: 15, status: 'Pending' },
      { type: 'Face Pulls (Cable)', duration: 20, intensity: 2, weight: 10, status: 'Pending' },
      { type: 'Lat Pulldown', duration: 30, intensity: 3, weight: 40, status: 'Pending' },
    ],
    legs: [
      { type: 'Barbell Squats', duration: 50, intensity: 5, weight: 80, status: 'Pending' },
      { type: 'Romanian Deadlifts', duration: 45, intensity: 5, weight: 90, status: 'Pending' },
      { type: 'Walking Lunges', duration: 30, intensity: 3, weight: 0, status: 'Pending' },
      { type: 'Calf Raises (Standing)', duration: 20, intensity: 2, weight: 0, status: 'Pending' },
      { type: 'Leg Press', duration: 40, intensity: 4, weight: 100, status: 'Pending' },
    ],
  };

  // Check localStorage for disclaimer acceptance on initial load
  useEffect(() => {
    const disclaimerAccepted = localStorage.getItem('ascend_disclaimer_accepted');
    if (disclaimerAccepted === 'true') {
      setShowDisclaimer(false);
    }
  }, []);

  // Handle disclaimer acceptance
  const handleAcceptDisclaimer = () => {
    localStorage.setItem('ascend_disclaimer_accepted', 'true');
    setShowDisclaimer(false);
  };


  // Authenticate user and set up Firestore listener
  useEffect(() => {
    // Only proceed with auth setup if disclaimer is not shown or has been accepted
    if (showDisclaimer) {
      setLoading(false); // Stop loading indicator if disclaimer is blocking
      return;
    }

    const setupFirebase = async () => {
      try {
        // Only attempt custom token sign-in if available and no user is already signed in
        if (initialAuthToken && !auth.currentUser) {
          await signInWithCustomToken(auth, initialAuthToken);
        } else if (!auth.currentUser) {
          // If no custom token and no user, sign in anonymously
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Firebase authentication error:", error);
        setMessage("Authentication failed. Please try again.");
        setMessageType('error');
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
        setUserName(user.displayName || user.email || 'Anonymous'); // Set user name
        console.log("User ID:", user.uid);
      } else {
        setUserId(null);
        setUserName(null);
        console.log("No user signed in.");
      }
      setLoading(false);
    });

    setupFirebase();

    return () => unsubscribe(); // Cleanup auth listener
  }, [showDisclaimer]);

  // Fetch daily entry for the selected date when userId or selectedDate changes
  useEffect(() => {
    if (userId) {
      const docRef = doc(db, `artifacts/${appId}/users/${userId}/dailyEntries`, selectedDate);
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setCurrentDayEntries(data);
          setDailyEntry({
            exercise: data.exercise || [],
            work: data.work || [],
            food: data.food || [],
            projects: data.projects || [],
            moneySpent: data.moneySpent || [],
            todo: data.todo || [],
            wealth: data.wealth || [],
            codeTasks: data.codeTasks || [],
            reflection: data.reflection || '',
            waterIntake: data.waterIntake || 0,
            bodyWeight: data.bodyWeight || '', // Load body weight
            fitnessGoal: data.fitnessGoal || '', // Load fitness goal
            dietaryPreference: data.dietaryPreference || '', // Load dietary preference
            dietPlan: data.dietPlan || {}, // Load diet plan
          });
        } else {
          setCurrentDayEntries(null);
          setDailyEntry({
            exercise: [],
            work: [],
            food: [],
            projects: [],
            moneySpent: [],
            todo: [],
            wealth: [],
            codeTasks: [],
            reflection: '',
            waterIntake: 0,
            bodyWeight: '', // Reset body weight
            fitnessGoal: '', // Reset fitness goal
            dietaryPreference: '', // Reset dietary preference
            dietPlan: {}, // Reset diet plan
          });
        }
      }, (error) => {
        console.error("Error fetching daily entry:", error);
        setMessage("Error loading data. Please try again.");
        setMessageType('error');
      });
      return () => unsubscribe(); // Cleanup snapshot listener
    }
  }, [userId, selectedDate]);

  // Fetch and aggregate monthly data for visuals tab and overall score calculation
  useEffect(() => {
    const fetchMonthlyData = async () => {
      if (!userId) return;

      const currentMonth = new Date(selectedDate.substring(0, 7)); // YYYY-MM
      const prevMonth = new Date(currentMonth);
      prevMonth.setMonth(prevMonth.getMonth() - 1);

      const currentMonthStart = currentMonth.toISOString().split('T')[0];
      const currentMonthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).toISOString().split('T')[0];

      const prevMonthStart = prevMonth.toISOString().split('T')[0];
      const prevMonthEnd = new Date(prevMonth.getFullYear(), prevMonth.getMonth() + 1, 0).toISOString().split('T')[0];

      const entriesRef = collection(db, `artifacts/${appId}/users/${userId}/dailyEntries`);

      // Fetch current month's data
      const currentMonthQuery = query(
        entriesRef,
        where('date', '>=', currentMonthStart),
        where('date', '<=', currentMonthEnd)
      );
      const currentMonthSnapshot = await getDocs(currentMonthQuery);
      let currentMonthAggregated = {
        exerciseMinutes: 0,
        workHours: 0,
        completedTodos: 0,
        foodEntries: 0,
        projectEntries: 0,
        wealthCompleted: 0,
        codeTasksCompleted: 0,
        moneySpentTotal: 0,
        waterIntakeTotal: 0,
        totalScore: 0,
        dailyScores: []
      };
      currentMonthSnapshot.forEach(docSnap => {
        const data = docSnap.data();
        currentMonthAggregated.exerciseMinutes += data.exercise?.reduce((sum, item) => sum + (Number(item.duration) || 0), 0) || 0;
        currentMonthAggregated.workHours += data.work?.reduce((sum, item) => sum + (Number(item.timeSpent) || 0), 0) || 0;
        currentMonthAggregated.completedTodos += data.todo?.filter(item => item.status === 'Completed').length || 0;
        currentMonthAggregated.foodEntries += data.food?.length || 0;
        currentMonthAggregated.projectEntries += data.projects?.length || 0;
        currentMonthAggregated.wealthCompleted += data.wealth?.filter(item => item.status === 'Completed').length || 0;
        currentMonthAggregated.codeTasksCompleted += data.codeTasks?.filter(item => item.status === 'Completed').length || 0;
        currentMonthAggregated.moneySpentTotal += data.moneySpent?.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) || 0;
        currentMonthAggregated.waterIntakeTotal += data.waterIntake || 0;
        const dailyScore = calculateOverallScore(data);
        currentMonthAggregated.totalScore += dailyScore;
        currentMonthAggregated.dailyScores.push({ date: data.date, score: dailyScore });
      });
      // Sort daily scores by date for the line chart
      currentMonthAggregated.dailyScores.sort((a, b) => new Date(a.date) - new Date(b.date));
      setMonthlySummary(currentMonthAggregated);

      // Fetch previous month's data
      const prevMonthQuery = query(
        entriesRef,
        where('date', '>=', prevMonthStart),
        where('date', '<=', prevMonthEnd)
      );
      const prevMonthSnapshot = await getDocs(prevMonthQuery);
      let prevMonthAggregated = {
        exerciseMinutes: 0,
        workHours: 0,
        completedTodos: 0,
        foodEntries: 0,
        projectEntries: 0,
        wealthCompleted: 0,
        codeTasksCompleted: 0,
        moneySpentTotal: 0,
        waterIntakeTotal: 0,
        totalScore: 0
      };
      prevMonthSnapshot.forEach(docSnap => {
        const data = docSnap.data();
        prevMonthAggregated.exerciseMinutes += data.exercise?.reduce((sum, item) => sum + (Number(item.duration) || 0), 0) || 0;
        prevMonthAggregated.workHours += data.work?.reduce((sum, item) => sum + (Number(item.timeSpent) || 0), 0) || 0;
        prevMonthAggregated.completedTodos += data.todo?.filter(item => item.status === 'Completed').length || 0;
        prevMonthAggregated.foodEntries += data.food?.length || 0;
        prevMonthAggregated.projectEntries += data.projects?.length || 0;
        prevMonthAggregated.wealthCompleted += data.wealth?.filter(item => item.status === 'Completed').length || 0;
        prevMonthAggregated.codeTasksCompleted += data.codeTasks?.filter(item => item.status === 'Completed').length || 0;
        prevMonthAggregated.moneySpentTotal += data.moneySpent?.reduce((sum, item) => sum + (Number(item.amount) || 0), 0) || 0;
        prevMonthAggregated.waterIntakeTotal += data.waterIntake || 0;
        prevMonthAggregated.totalScore += calculateOverallScore(data);
      });
      setPrevMonthlySummary(prevMonthAggregated);
    };

    // Only fetch if userId is available and if the active tab is visuals or if monthlySummary is null (initial load)
    if (userId && (activeTab === 'visuals' || !monthlySummary)) {
      fetchMonthlyData();
    }
  }, [userId, selectedDate, activeTab, calculateOverallScore, monthlySummary]);


  // Handle various input changes
  const handleInputChange = (category, index, field, value) => {
    setDailyEntry(prev => {
      const newCategory = [...prev[category]];
      // Basic validation: ensure numbers are positive where applicable
      if (['duration', 'intensity', 'calories', 'timeSpent', 'progress', 'amount', 'weight', 'bodyWeight'].includes(field) && Number(value) < 0) { // Added bodyWeight
        setMessage(`Value for ${field} cannot be negative.`);
        setMessageType('error');
        return prev; // Don't update state if invalid
      }
      newCategory[index][field] = value;
      return { ...prev, [category]: newCategory };
    });
  };

  // Handle body weight change directly
  const handleBodyWeightChange = (e) => {
    const value = Number(e.target.value);
    setDailyEntry(prev => ({
      ...prev,
      bodyWeight: value >= 0 ? value : '' // Ensure non-negative, keep as empty string if 0 for input clarity
    }));
  };

  // Handle fitness goal change
  const handleFitnessGoalChange = (goal) => {
    setDailyEntry(prev => ({
      ...prev,
      fitnessGoal: goal
    }));
  };

  // Handle dietary preference change
  const handleDietaryPreferenceChange = (preference) => {
    setDailyEntry(prev => ({
      ...prev,
      dietaryPreference: preference
    }));
  };

  // Calculate estimated calories and protein based on body weight and fitness goal
  const calculateNutritionRequirements = useCallback(() => {
    const weight = Number(dailyEntry.bodyWeight);
    if (!weight || weight <= 0) {
      return { calories: 'N/A', protein: 'N/A' };
    }

    let calories = weight * 22; // Baseline for maintenance
    let protein = weight * 1.8; // Baseline for active individuals

    switch (dailyEntry.fitnessGoal) {
      case 'bulking':
        calories = calories * 1.15; // +15% for bulking
        protein = weight * 2.2; // Higher protein for muscle gain
        break;
      case 'cutting':
        calories = calories * 0.85; // -15% for cutting
        protein = weight * 2.0; // Maintain high protein to preserve muscle
        break;
      case 'leanGains':
        // Calories near maintenance, slightly higher protein
        protein = weight * 1.9;
        break;
      default:
        // Default values (maintenance)
        break;
    }

    return {
      calories: calories.toFixed(0),
      protein: protein.toFixed(1)
    };
  }, [dailyEntry.bodyWeight, dailyEntry.fitnessGoal]);

  const { calories: estimatedCalories, protein: estimatedProtein } = calculateNutritionRequirements();


  // Add new entry functions
  const addEntry = (category, defaultValues) => {
    setDailyEntry(prev => ({
      ...prev,
      [category]: [...prev[category], defaultValues]
    }));
  };

  // Handle deletion of an entry
  const handleDeleteEntry = (category, indexToDelete) => {
    setDailyEntry(prev => {
      const newCategory = prev[category].filter((_, index) => index !== indexToDelete);
      return { ...prev, [category]: newCategory };
    });
    setMessage('Entry deleted. Remember to save!');
    setMessageType('success');
  };

  // Handle adding a workout template
  const handleAddWorkoutTemplate = (templateName) => {
    const template = workoutTemplates[templateName];
    if (template) {
      setDailyEntry(prev => ({
        ...prev,
        exercise: [...prev.exercise, ...template.map(ex => ({...ex}))] // Deep copy template exercises
      }));
      setMessage(`Added ${templateName} workout template!`);
      setMessageType('success');
      setActiveExerciseSubTab('custom'); // Switch back to custom view after adding
    } else {
      setMessage('Workout template not found.');
      setMessageType('error');
    }
  };

  // Generate a simplified 7-day diet plan
  const generateDietPlan = useCallback(() => {
    const { calories, protein } = calculateNutritionRequirements();
    if (calories === 'N/A' || protein === 'N/A' || !dailyEntry.dietaryPreference) {
      setMessage("Please enter your body weight and select a dietary preference to generate a diet plan.");
      setMessageType('error');
      return;
    }

    const dailyCalories = Number(calories);
    const dailyProtein = Number(protein);
    const preference = dailyEntry.dietaryPreference;

    const plan = {};
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const indianMealIdeas = {
      veg: {
        breakfast: [
          { desc: 'Poha', cals: 300, prot: 8, qty: '1 cup' },
          { desc: 'Idli with sambar and coconut chutney', cals: 350, prot: 10, qty: '2 pcs' },
          { desc: 'Paneer Bhurji with whole-wheat roti', cals: 400, prot: 25, qty: '1 serving' },
          { desc: 'Vegetable Upma', cals: 280, prot: 7, qty: '1 cup' },
        ],
        lunch: [
          { desc: 'Dal, Roti, mixed vegetable sabzi, salad', cals: 550, prot: 20, qty: '1 bowl dal, 2 roti, 1 cup sabzi, 1 cup salad' },
          { desc: 'Paneer curry with brown rice and cucumber raita', cals: 600, prot: 30, qty: '1 cup curry, 1 cup rice, 1/2 cup raita' },
          { desc: 'Vegetable Pulao with curd', cals: 500, prot: 15, qty: '1.5 cups pulao, 1/2 cup curd' },
          { desc: 'Rajma Chawal', cals: 580, prot: 22, qty: '1 cup rajma, 1 cup rice' },
        ],
        dinner: [
          { desc: 'Mixed vegetable khichdi with curd', cals: 450, prot: 12, qty: '1.5 cups khichdi, 1/2 cup curd' },
          { desc: 'Palak Paneer with Roti', cals: 500, prot: 28, qty: '1 cup palak paneer, 1 roti' },
          { desc: 'Vegetable Dalia', cals: 400, prot: 10, qty: '1.5 cups' },
        ],
        snack: [
          { desc: 'Fruit bowl (apple, banana, orange)', cals: 150, prot: 2, qty: '1 bowl' },
          { desc: 'Roasted chana', cals: 180, prot: 10, qty: '50g' },
          { desc: 'Sprouts salad', cals: 120, prot: 8, qty: '1 cup' },
          { desc: 'Glass of buttermilk', cals: 80, prot: 3, qty: '200ml' },
        ]
      },
      nonVeg: {
        breakfast: [
          { desc: 'Egg Bhurji with whole wheat toast', cals: 380, prot: 20, qty: '2 eggs, 2 slices toast' },
          { desc: 'Chicken & vegetable omelette', cals: 420, prot: 28, qty: '3 eggs, 50g chicken' },
          { desc: 'Boiled eggs with fruit', cals: 250, prot: 12, qty: '2 eggs, 1 apple' },
        ],
        lunch: [
          { desc: 'Chicken curry with brown rice and salad', cals: 600, prot: 45, qty: '1 cup curry, 1 cup rice, 1 cup salad' },
          { desc: 'Fish curry with steamed rice and green salad', cals: 580, prot: 40, qty: '1 cup curry, 1 cup rice, 1 cup salad' },
          { desc: 'Egg curry with Roti and dal', cals: 550, prot: 30, qty: '2 eggs, 2 roti, 1/2 cup dal' },
        ],
        dinner: [
          { desc: 'Grilled chicken breast with roasted vegetables', cals: 500, prot: 40, qty: '150g chicken, 1 cup veggies' },
          { desc: 'Fish tikka with mint chutney and salad', cals: 480, prot: 35, qty: '150g fish' },
          { desc: 'Lean lamb keema with pav', cals: 550, prot: 38, qty: '100g keema, 2 pav' },
        ],
        snack: [
          { desc: 'Boiled eggs', cals: 150, prot: 12, qty: '2 eggs' },
          { desc: 'Chicken tikka (small portion)', cals: 200, prot: 25, qty: '100g' },
          { desc: 'Whey protein shake', cals: 150, prot: 25, qty: '1 scoop' },
        ]
      }
    };

    const selectedMealIdeas = indianMealIdeas[preference];

    days.forEach(day => {
      let currentDayCals = 0;
      let currentDayProt = 0;
      const dayMeals = [];
      const mealsPerDayTypes = ['breakfast', 'lunch', 'dinner', 'snack']; // Primary meal types

      // Try to add main meals first
      mealsPerDayTypes.forEach(mealType => {
        const mealsOfType = selectedMealIdeas[mealType] || [];
        if (mealsOfType.length > 0) {
          // Sort by how well it fits remaining protein, then calories
          mealsOfType.sort((a, b) => {
            const remainingCals = dailyCalories - currentDayCals;
            const remainingProt = dailyProtein - currentDayProt;

            const scoreA = Math.abs(remainingCals - a.cals) + Math.abs(remainingProt - a.prot * 5); // Protein weighted more
            const scoreB = Math.abs(remainingCals - b.cals) + Math.abs(remainingProt - b.prot * 5);
            return scoreA - scoreB;
          });

          const chosenMeal = mealsOfType[0]; // Pick the best fitting meal
          if (currentDayCals + chosenMeal.cals <= dailyCalories * 1.2 && currentDayProt + chosenMeal.prot <= dailyProtein * 1.5) {
            dayMeals.push({ ...chosenMeal });
            currentDayCals += chosenMeal.cals;
            currentDayProt += chosenMeal.prot;
          }
        }
      });

      // Now, try to fill remaining protein/calorie gaps with snacks
      let snackAttempts = 0;
      const maxSnacks = 2; // Limit to 2 extra snacks
      while ((currentDayProt < dailyProtein * 0.9 || currentDayCals < dailyCalories * 0.9) && snackAttempts < maxSnacks) {
        const availableSnacks = selectedMealIdeas.snack.filter(s =>
          (currentDayCals + s.cals <= dailyCalories * 1.1) &&
          (currentDayProt + s.prot <= dailyProtein * 1.2)
        );

        if (availableSnacks.length > 0) {
          // Prioritize protein-rich snacks if protein is low
          availableSnacks.sort((a, b) => {
            const remainingProt = dailyProtein - currentDayProt;
            const scoreA = Math.abs(remainingProt - a.prot);
            const scoreB = Math.abs(remainingProt - b.prot);
            return scoreA - scoreB;
          });
          const chosenSnack = availableSnacks[0];
          dayMeals.push({ ...chosenSnack });
          currentDayCals += chosenSnack.cals;
          currentDayProt += chosenSnack.prot;
        }
        snackAttempts++;
      }


      // Calculate daily totals for the plan
      const dayTotalCals = dayMeals.reduce((sum, meal) => sum + meal.cals, 0);
      const dayTotalProt = dayMeals.reduce((sum, meal) => sum + meal.prot, 0);

      plan[day] = {
        meals: dayMeals,
        totalCals: dayTotalCals,
        totalProt: dayTotalProt
      };
    });

    setDailyEntry(prev => ({
      ...prev,
      dietPlan: plan
    }));
    setMessage("7-Day Indian Diet Plan Generated!");
    setMessageType('success');

  }, [dailyEntry.bodyWeight, dailyEntry.fitnessGoal, dailyEntry.dietaryPreference, calculateNutritionRequirements, setMessage, setMessageType]);


  // Handle reflection change
  const handleReflectionChange = (e) => {
    setDailyEntry(prev => ({ ...prev, reflection: e.target.value }));
  };

  // Handle water intake change
  const handleWaterChange = (amount) => {
    setDailyEntry(prev => ({ ...prev, waterIntake: Math.max(0, prev.waterIntake + amount) }));
  };

  // Auto-save effect
  useEffect(() => {
    // Clear any existing timer
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    // Set a new timer to save after 1 second of inactivity
    autoSaveTimerRef.current = setTimeout(() => {
      saveDailyEntryToFirestore(); // Call the actual save function
    }, 1000); // 1 second debounce

    // Cleanup function: clear timer if component unmounts or dependencies change
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [dailyEntry, selectedDate, userId]); // Dependencies: save when dailyEntry, date, or user changes

  // Renamed save function to be internal and called by auto-save
  const saveDailyEntryToFirestore = async () => {
    if (!userId) {
      // Don't try to save if no user is authenticated yet
      return;
    }

    try {
      const docRef = doc(db, `artifacts/${appId}/users/${userId}/dailyEntries`, selectedDate);
      await setDoc(docRef, { ...dailyEntry, date: selectedDate, userId: userId }, { merge: true });
      // Removed direct message for auto-save to avoid spamming user
      // setMessage('Daily entry auto-saved!');
      // setMessageType('success');
    } catch (error) {
      console.error("Error auto-saving daily entry:", error);
      setMessage("Error auto-saving entry. Please check console.");
      setMessageType('error');
    }
  };


  // Handle user sign out
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setUserId(null);
      setMessage('Signed out successfully!');
      setMessageType('success');
    } catch (error) {
      console.error("Error signing out:", error);
      setMessage("Error signing out. Please try again.");
      setMessageType('error');
    }
  };

  // Function to handle copying data from a past day
  const handleCopyFromPastDay = async (copyFromDate) => {
    if (!userId) {
      setMessage("User not authenticated.");
      setMessageType('error');
      return;
    }
    if (!copyFromDate) {
      setMessage("Please select a date to copy from.");
      setMessageType('error');
      return;
    }

    try {
      const docRef = doc(db, `artifacts/${appId}/users/${userId}/dailyEntries`, copyFromDate);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const copiedData = docSnap.data();
        // Overwrite current dailyEntry state with copied data
        setDailyEntry({
          exercise: copiedData.exercise || [],
          work: copiedData.work || [],
          food: copiedData.food || [],
          projects: copiedData.projects || [],
          moneySpent: copiedData.moneySpent || [],
          todo: copiedData.todo || [],
          wealth: copiedData.wealth || [],
          codeTasks: copiedData.codeTasks || [],
          reflection: copiedData.reflection || '',
          waterIntake: copiedData.waterIntake || 0,
          bodyWeight: copiedData.bodyWeight || '',
          fitnessGoal: copiedData.fitnessGoal || '',
          dietaryPreference: copiedData.dietaryPreference || '',
          dietPlan: copiedData.dietPlan || {},
        });
        setMessage(`Entries from ${copyFromDate} copied successfully! Changes will auto-save.`);
        setMessageType('success');
      } else {
        setMessage(`No entries found for ${copyFromDate}.`);
        setMessageType('error');
      }
    } catch (error) {
      console.error("Error copying data:", error);
      setMessage("Error copying data. Please try again.");
      setMessageType('error');
    }
  };

  // Handle Google Sign-in
  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setMessage('Signed in with Google successfully!');
      setMessageType('success');
    } catch (error) {
      console.error("Google Sign-in error:", error);
      setMessage(`Google Sign-in failed: ${error.message}`);
      setMessageType('error');
    }
  };

  // Function to add generated diet plan meals to food log
  const addDietPlanToFoodLog = (day) => {
    const mealsForToday = dailyEntry.dietPlan[day]?.meals; // Access meals array

    if (mealsForToday && mealsForToday.length > 0) {
      setDailyEntry(prev => {
        const newFoodEntries = [...prev.food];
        mealsForToday.forEach(meal => { // Iterate over meal objects
          newFoodEntries.push({ meal: meal.desc, description: `Planned: ${meal.desc} (${meal.cals} kcal, ${meal.prot}g prot, ${meal.qty})`, calories: meal.cals, status: 'Pending' }); // Use meal.desc, meal.cals
        });
        return { ...prev, food: newFoodEntries };
      });
      setMessage(`Added ${day}'s diet plan meals to Food Log!`);
      setMessageType('success');
    } else {
      setMessage("No diet plan meals found for today to add to log.");
      setMessageType('error');
    }
  };


  if (loading || showDisclaimer) { // Show loading or disclaimer first
    return (
      <>
        {showDisclaimer && <BrutalDisclaimerModal onAccept={handleAcceptDisclaimer} />}
        {loading && !showDisclaimer && ( // Only show loading if disclaimer is not active
          <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="text-xl font-semibold text-gray-700">Loading app...</div>
          </div>
        )}
      </>
    );
  }

  // Render authentication options if no user is signed in
  if (!userId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4 font-sans">
        <div className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md w-full">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">Welcome to Ascend!</h1>
          <p className="text-gray-600 mb-6">Sign in to start tracking your progress.</p>
          {message && (
            <div className={`p-3 mb-4 rounded-lg text-center ${messageType === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message}
            </div>
          )}
          <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:shadow-outline text-lg mb-4"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M12.24 10.284V13.716H18.48C18.316 14.684 17.78 15.86 16.64 16.94C15.5 18.02 14.072 19.16 12.24 19.16C9.12 19.16 6.56 16.6 6.56 13.48C6.56 10.36 9.12 7.8 12.24 7.8C13.92 7.8 15.196 8.496 16.188 9.444L18.78 6.852C17.064 5.26 14.88 4.2 12.24 4.2C7.36 4.2 3.2 8.36 3.2 13.48C3.2 18.6 7.36 22.76 12.24 22.76C17.52 22.76 21.08 18.96 21.08 13.24C21.08 12.44 21.004 11.72 20.852 11.04H12.24Z" fill="white"/></svg>
            Sign in with Google
          </button>
          <button
            onClick={() => signInAnonymously(auth)}
            className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:shadow-outline text-lg"
          >
            Sign in Anonymously
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center p-4 font-sans pb-24 animate-fade-in">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-2xl mb-4">
        <Header userId={userId} handleSignOut={handleSignOut} setActiveTab={setActiveTab} activeTab={activeTab} userName={userName} />

        <MessageModal message={message} type={messageType} onClose={() => setMessage('')} />
        <CopyFromPastDayModal show={showCopyModal} onClose={() => setShowCopyModal(false)} onCopy={handleCopyFromPastDay} />
        <DishDescriptionModal show={showDishDescriptionModal} onClose={() => setShowDishDescriptionModal(false)} description={selectedDishDescription} /> {/* Dish Description Modal */}

        {/* Date Picker and Copy Button */}
        <div className="mb-6 flex items-end space-x-2">
          <div className="flex-grow">
            <label htmlFor="date-picker" className="block text-gray-700 text-sm font-bold mb-2">
              Select Date:
            </label>
            <input
              type="date"
              id="date-picker"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-blue-500 transition duration-200"
            />
          </div>
          <button
            onClick={() => setShowCopyModal(true)}
            className="p-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105 flex items-center justify-center h-10"
            title="Copy from Past Day"
          >
            <Copy className="w-5 h-5" />
            <span className="ml-1 text-sm font-medium hidden sm:inline">Copy</span>
          </button>
        </div>

        {/* Navigation Tabs - Made horizontally scrollable on mobile, fill space on larger screens */}
        <div className="flex bg-gray-100 p-2 rounded-lg mb-6 shadow-inner overflow-x-auto whitespace-nowrap gap-2 md:justify-evenly">
          <TabButton icon={<Home />} label="Home" active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
          <TabButton icon={<Dumbbell />} label="Exercise" active={activeTab === 'exercise'} onClick={() => setActiveTab('exercise')} />
          <TabButton icon={<Utensils />} label="Food" active={activeTab === 'food'} onClick={() => setActiveTab('food')} />
          <TabButton icon={<Code />} label="Code" active={activeTab === 'code'} onClick={() => setActiveTab('code')} />
          <TabButton icon={<DollarSign />} label="Wealth" active={activeTab === 'wealth'} onClick={() => setActiveTab('wealth')} />
          <TabButton icon={<ListTodo />} label="To-Do" active={activeTab === 'todo'} onClick={() => setActiveTab('todo')} />
          <TabButton icon={<Clock />} label="Schedule" active={activeTab === 'schedule'} onClick={() => setActiveTab('schedule')} />
          <TabButton icon={<PlusCircle />} label="More" active={activeTab === 'more'} onClick={() => setActiveTab('more')} />
        </div>

        {/* Content based on Active Tab */}
        <div className="tab-content">
          {activeTab === 'home' && (
            <div className="p-4 text-center text-gray-700 bg-blue-50 rounded-lg border border-blue-200 animate-fade-in">
              <h2 className="text-xl font-semibold mb-2">Welcome to your Ascend Dashboard!</h2>
              <p>Select a tab above to log your daily activities or view your progress.</p>
              {/* Daily Summary Display - now only in Home tab and collapsible */}
              <DailySummaryDisplay currentDayEntries={currentDayEntries} selectedDate={selectedDate} isCollapsed={isSummaryCollapsed} toggleCollapse={() => setIsSummaryCollapsed(!isSummaryCollapsed)} onShowDescription={(desc) => { setSelectedDishDescription(desc); setShowDishDescriptionModal(true); }} /> {/* Pass onShowDescription */}

              {/* Pending Tasks Section */}
              {currentDayEntries && (currentDayEntries.work?.length > 0 || currentDayEntries.projects?.length > 0 || currentDayEntries.todo?.some(t => t.status === 'Pending') || currentDayEntries.codeTasks?.some(t => t.status === 'Pending') || currentDayEntries.wealth?.some(t => t.status === 'Pending')) && (
                <div className="mt-6 p-3 bg-red-50 rounded-lg border border-red-200 shadow-sm text-left">
                  <h3 className="font-semibold text-lg text-red-700 mb-2 flex items-center">
                    <ListTodo className="w-5 h-5 mr-2 text-red-600" />
                    Pending Tasks for {selectedDate}
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {currentDayEntries.work?.map((item, index) => (
                      <li key={`work-pending-${index}`}>
                        <span className="font-medium">Work:</span> {item.project} - {item.task}
                      </li>
                    ))}
                    {currentDayEntries.projects?.map((item, index) => (
                      <li key={`project-pending-${index}`}>
                        <span className="font-medium">Project:</span> {item.name} ({item.progress}% done) - {item.notes}
                      </li>
                    ))}
                    {currentDayEntries.codeTasks?.filter(t => t.status === 'Pending').map((item, index) => (
                      <li key={`code-task-pending-${index}`}>
                        <span className="font-medium">Code Task:</span> {item.task}
                      </li>
                    ))}
                    {currentDayEntries.wealth?.filter(t => t.status === 'Pending').map((item, index) => (
                      <li key={`wealth-pending-${index}`}>
                        <span className="font-medium">Wealth Idea/Task:</span> {item.task}
                      </li>
                    ))}
                    {currentDayEntries.todo?.filter(t => t.status === 'Pending').map((item, index) => (
                      <li key={`todo-pending-${index}`}>
                        <span className="font-medium">To-Do:</span> {item.task}
                      </li>
                    ))}
                    {(currentDayEntries.work?.length === 0 && currentDayEntries.projects?.length === 0 && !currentDayEntries.todo?.some(t => t.status === 'Pending') && !currentDayEntries.codeTasks?.some(t => t.status === 'Pending') && !currentDayEntries.wealth?.some(t => t.status === 'Pending')) && (
                        <p className="text-gray-600 italic">No pending tasks for today. Great job!</p>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'exercise' && (
            <div className="animate-fade-in">
              <div className="flex justify-center space-x-4 mb-6">
                <button
                  onClick={() => setActiveExerciseSubTab('custom')}
                  className={`px-6 py-2 rounded-lg font-semibold transition-colors duration-200 ${
                    activeExerciseSubTab === 'custom' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Custom Exercise
                </button>
                <button
                  onClick={() => setActiveExerciseSubTab('gym')}
                  className={`px-6 py-2 rounded-lg font-semibold transition-colors duration-200 ${
                    activeExerciseSubTab === 'gym' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Gym Templates
                </button>
              </div>

              {activeExerciseSubTab === 'custom' && (
                <CategorySection
                  title="Custom Exercise"
                  icon={<Dumbbell className="w-6 h-6 mr-2 text-blue-600" />}
                  category="exercise"
                  entries={dailyEntry.exercise}
                  onInputChange={handleInputChange}
                  onAddEntry={() => addEntry('exercise', { type: '', duration: '', intensity: '', weight: '', status: 'Pending' })}
                  onDeleteEntry={handleDeleteEntry}
                  fields={[
                    { name: 'type', placeholder: 'Type (e.g., Cardio)', type: 'text' },
                    { name: 'duration', placeholder: 'Duration (minutes)', type: 'number' },
                    { name: 'intensity', placeholder: 'Intensity (1-5)', type: 'number', min: 1, max: 5 },
                    { name: 'weight', placeholder: 'Weight (kg)', type: 'number' }
                  ]}
                  color="blue"
                >
                </CategorySection>
              )}

              {activeExerciseSubTab === 'gym' && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="text-xl font-semibold text-blue-800 mb-4">Choose a Workout Template:</h3>
                  {Object.keys(workoutTemplates).map((templateName) => (
                    <div key={templateName} className="mb-4 p-4 bg-white rounded-lg shadow-sm">
                      <h4 className="text-lg font-semibold text-gray-800 mb-2 capitalize">{templateName} Day</h4>
                      <ul className="list-none list-inside text-gray-700 mb-3"> {/* Changed to list-none */}
                        {workoutTemplates[templateName].map((exercise, idx) => (
                          <li key={idx}>
                            {exercise.type} ({exercise.duration} mins, {exercise.weight} kg, Intensity: {exercise.intensity}/5)
                          </li>
                        ))}
                      </ul>
                      <button
                        onClick={() => handleAddWorkoutTemplate(templateName)}
                        className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105"
                      >
                        Add All {templateName} Exercises
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'food' && (
            <div className="animate-fade-in">
              {/* Collapsible Nutrition Planner */}
              <div className="mb-6 p-4 border border-green-200 rounded-lg bg-green-50">
                <button
                  onClick={() => setIsNutritionPlannerCollapsed(!isNutritionPlannerCollapsed)}
                  className="w-full flex justify-between items-center text-xl font-semibold text-green-800 px-2 py-1 rounded-lg hover:bg-green-100 transition-colors"
                >
                  <div className="flex items-center">
                    <Utensils className="w-6 h-6 mr-2 text-green-600" />
                    Nutrition Planner
                  </div>
                  <span>{isNutritionPlannerCollapsed ? '▼' : '▲'}</span>
                </button>

                {!isNutritionPlannerCollapsed && (
                  <div className="animate-fade-in mt-4"> {/* Added mt-4 for spacing */}
                    <div className="mb-4">
                      <label htmlFor="body-weight" className="block text-gray-700 text-sm font-bold mb-2">
                        Your Body Weight (kg):
                      </label>
                      <input
                        type="number"
                        id="body-weight"
                        placeholder="Enter your weight in kg"
                        value={dailyEntry.bodyWeight}
                        onChange={handleBodyWeightChange}
                        min="0"
                        className="shadow appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-green-500 transition duration-200"
                      />
                    </div>
                    {/* Fitness Goal Selection */}
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        Your Fitness Goal:
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => handleFitnessGoalChange('bulking')}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 ${
                            dailyEntry.fitnessGoal === 'bulking' ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          Bulking
                        </button>
                        <button
                          onClick={() => handleFitnessGoalChange('cutting')}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 ${
                            dailyEntry.fitnessGoal === 'cutting' ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          Cutting
                        </button>
                        <button
                          onClick={() => handleFitnessGoalChange('leanGains')}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 ${
                            dailyEntry.fitnessGoal === 'leanGains' ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          Lean Gains
                        </button>
                        <button
                          onClick={() => handleFitnessGoalChange('')} // Option to clear goal
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 ${
                            dailyEntry.fitnessGoal === '' ? 'bg-gray-400 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          Clear Goal
                        </button>
                      </div>
                    </div>
                    {/* Dietary Preference Selection */}
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        Dietary Preference:
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => handleDietaryPreferenceChange('veg')}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 ${
                            dailyEntry.dietaryPreference === 'veg' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          Vegetarian
                        </button>
                        <button
                          onClick={() => handleDietaryPreferenceChange('nonVeg')}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 ${
                            dailyEntry.dietaryPreference === 'nonVeg' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          Non-Vegetarian
                        </button>
                        <button
                          onClick={() => handleDietaryPreferenceChange('')}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 ${
                            dailyEntry.dietaryPreference === '' ? 'bg-gray-400 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                        >
                          Clear Preference
                        </button>
                      </div>
                    </div>
                    {/* Display Calculated Requirements */}
                    {dailyEntry.bodyWeight > 0 && (dailyEntry.fitnessGoal || dailyEntry.dietaryPreference) && (
                      <div className="p-3 bg-white rounded-lg shadow-sm mt-4">
                        <h4 className="font-semibold text-gray-800 mb-2">Estimated Daily Requirements:</h4>
                        <p className="text-gray-700">Calories: <span className="font-medium">{estimatedCalories}</span> kcal</p>
                        <p className="text-gray-700">Protein: <span className="font-medium">{estimatedProtein}</span> grams</p>
                      </div>
                    )}
                    <button
                      onClick={generateDietPlan}
                      className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105"
                    >
                      Generate 7-Day Diet Plan
                    </button>

                    {/* Display Generated Diet Plan - NOW NESTED HERE */}
                    {Object.keys(dailyEntry.dietPlan).length > 0 && (
                      <div className="mt-6 p-4 border border-purple-200 rounded-lg bg-purple-50 animate-fade-in">
                        <h3 className="text-xl font-semibold text-purple-800 mb-4">Your 7-Day Diet Plan:</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {Object.keys(dailyEntry.dietPlan).map(day => (
                            <div key={day} className="bg-white p-3 rounded-lg shadow-md flex flex-col justify-between h-full"> {/* Added flex-col and h-full */}
                              <div>
                                <h4 className="font-bold text-gray-800 mb-2 text-lg">{day}</h4> {/* Made day bold and larger */}
                                <ul className="list-none list-inside text-gray-700 text-sm space-y-1 mb-3"> {/* Removed disc, reduced font size */}
                                  {dailyEntry.dietPlan[day].meals?.map((meal, idx) => (
                                    <li key={idx} className="mb-1">
                                      <span className="font-medium">{meal.desc}</span>
                                      <br />
                                      <span className="text-xs text-gray-500">({meal.cals} kcal, {meal.prot}g prot) - {meal.qty}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="mt-auto pt-3 border-t border-gray-200"> {/* Added border-top and mt-auto */}
                                <p className="font-bold text-indigo-700 text-base"> {/* Larger and bolder totals */}
                                  Total: {dailyEntry.dietPlan[day].totalCals} kcal, {dailyEntry.dietPlan[day].totalProt}g prot
                                </p>
                                <button
                                  onClick={() => addDietPlanToFoodLog(day)}
                                  className="w-full mt-3 bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-1 px-3 rounded-lg text-sm shadow-md transition duration-200 ease-in-out transform hover:scale-105"
                                >
                                  Add {day}'s Diet to Food Log
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <CategorySection
                title="Food Log"
                icon={<Utensils className="w-6 h-6 mr-2 text-orange-600" />}
                category="food"
                entries={dailyEntry.food}
                onInputChange={handleInputChange}
                onAddEntry={() => addEntry('food', { meal: '', description: '', calories: '', status: 'Pending' })}
                onDeleteEntry={handleDeleteEntry}
                fields={[
                  { name: 'meal', placeholder: 'Meal (e.g., Breakfast)', type: 'text' },
                  { name: 'description', placeholder: 'Description', type: 'text' },
                  { name: 'calories', placeholder: 'Calories (approx)', type: 'number' }
                ]}
                color="orange"
              />
            </div>
          )}

          {activeTab === 'code' && (
            <>
              <CategorySection
                title="Work"
                icon={<Code className="w-6 h-6 mr-2 text-green-600" />}
                category="work"
                entries={dailyEntry.work}
                onInputChange={handleInputChange}
                onAddEntry={() => addEntry('work', { project: '', task: '', timeSpent: '' })}
                onDeleteEntry={handleDeleteEntry}
                fields={[
                  { name: 'project', placeholder: 'Project Name', type: 'text' },
                  { name: 'task', placeholder: 'Task Description', type: 'text' },
                  { name: 'timeSpent', placeholder: 'Time Spent (hours)', type: 'number' }
                ]}
                color="green"
              />
              <CategorySection
                title="Projects"
                icon={<Code className="w-6 h-6 mr-2 text-indigo-600" />}
                category="projects"
                entries={dailyEntry.projects}
                onInputChange={handleInputChange}
                onAddEntry={() => addEntry('projects', { name: '', progress: '', notes: '' })}
                onDeleteEntry={handleDeleteEntry}
                fields={[
                  { name: 'name', placeholder: 'Project Name', type: 'text' },
                  { name: 'progress', placeholder: 'Progress (%)', type: 'number', min: 0, max: 100 },
                  { name: 'notes', placeholder: 'Notes/Tasks Completed', type: 'text' }
                ]}
                color="indigo"
              />
              {/* Code Tasks Section */}
              <CategorySection
                title="Code Tasks"
                icon={<Code className="w-6 h-6 mr-2 text-gray-600" />}
                category="codeTasks"
                entries={dailyEntry.codeTasks}
                onInputChange={handleInputChange}
                onAddEntry={() => addEntry('codeTasks', { task: '', status: 'Pending' })}
                onDeleteEntry={handleDeleteEntry}
                fields={[
                  { name: 'task', placeholder: 'Code Task Description', type: 'text' }
                ]}
                color="gray"
              >
                {/* Custom rendering for Code Tasks status buttons */}
                {dailyEntry.codeTasks.map((item, index) => (
                  <div key={index} className="flex items-center gap-2 mb-3 p-3 bg-white rounded-lg shadow-sm animate-slide-in-right">
                    <input
                      type="text"
                      placeholder="Code Task Description"
                      value={item.task}
                      onChange={(e) => handleInputChange('codeTasks', index, 'task', e.target.value)}
                      className="shadow-sm appearance-none border rounded-lg py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline flex-grow transition duration-200"
                    />
                    <button
                      onClick={() => handleInputChange('codeTasks', index, 'status', 'Pending')}
                      className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-200 ${
                        item.status === 'Pending' ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-orange-100'
                      }`}
                    >
                      Pending
                    </button>
                    <button
                      onClick={() => handleInputChange('codeTasks', index, 'status', 'Completed')}
                      className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-200 ${
                        item.status === 'Completed' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-green-100'
                      }`}
                    >
                      Completed
                    </button>
                    <button
                      onClick={() => handleDeleteEntry('codeTasks', index)}
                      className="p-2 bg-red-400 hover:bg-red-500 text-white rounded-full shadow-md transition duration-200 ease-in-out transform hover:scale-110"
                      title="Delete Entry"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => addEntry('codeTasks', { task: '', status: 'Pending' })}
                  className={`mt-2 bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105`}
                >
                  Add Code Task
                </button>
              </CategorySection>
            </>
          )}

          {activeTab === 'wealth' && (
            <CategorySection
              title="Wealth Ideas/Tasks"
              icon={<DollarSign className="w-6 h-6 mr-2 text-red-600" />}
              category="wealth"
              entries={dailyEntry.wealth}
              onInputChange={handleInputChange}
              onAddEntry={() => addEntry('wealth', { task: '', status: 'Pending' })}
              onDeleteEntry={handleDeleteEntry}
              fields={[
                { name: 'task', placeholder: 'Wealth Idea/Task Description', type: 'text' }
              ]}
              color="red"
            >
              {/* Custom rendering for Wealth status buttons */}
              {dailyEntry.wealth.map((item, index) => (
                <div key={index} className="flex items-center gap-2 mb-3 p-3 bg-white rounded-lg shadow-sm animate-slide-in-right">
                  <input
                    type="text"
                    placeholder="Wealth Idea/Task Description"
                    value={item.task}
                    onChange={(e) => handleInputChange('wealth', index, 'task', e.target.value)}
                    className="shadow-sm appearance-none border rounded-lg py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline flex-grow transition duration-200"
                  />
                  <button
                    onClick={() => handleInputChange('wealth', index, 'status', 'Pending')}
                    className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-200 ${
                      item.status === 'Pending' ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-orange-100'
                    }`}
                  >
                    Pending
                  </button>
                  <button
                    onClick={() => handleInputChange('wealth', index, 'status', 'Completed')}
                    className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-200 ${
                      item.status === 'Completed' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-green-100'
                    }`}
                  >
                    Completed
                  </button>
                  <button
                    onClick={() => handleDeleteEntry('wealth', index)}
                    className="p-2 bg-red-400 hover:bg-red-500 text-white rounded-full shadow-md transition duration-200 ease-in-out transform hover:scale-110"
                    title="Delete Entry"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                  </button>
                </div>
              ))}
              <button
                onClick={() => addEntry('wealth', { task: '', status: 'Pending' })}
                className={`mt-2 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105`}
              >
                Add Wealth Idea/Task
              </button>
            </CategorySection>
          )}

          {activeTab === 'todo' && (
            <CategorySection
              title="To-Do List"
              icon={<ListTodo className="w-6 h-6 mr-2 text-purple-600" />}
              category="todo"
              entries={dailyEntry.todo}
              onInputChange={handleInputChange}
              onAddEntry={() => addEntry('todo', { task: '', status: 'Pending' })}
              onDeleteEntry={handleDeleteEntry}
              fields={[
                { name: 'task', placeholder: 'Task Description', type: 'text' }
              ]}
              color="purple"
            >
              {/* Custom rendering for To-Do status buttons */}
              {dailyEntry.todo.map((item, index) => (
                <div key={index} className="flex items-center gap-2 mb-3 p-3 bg-white rounded-lg shadow-sm animate-slide-in-right">
                  <input
                    type="text"
                    placeholder="Task Description"
                    value={item.task}
                    onChange={(e) => handleInputChange('todo', index, 'task', e.target.value)}
                    className="shadow-sm appearance-none border rounded-lg py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline flex-grow transition duration-200"
                  />
                  <button
                    onClick={() => handleInputChange('todo', index, 'status', 'Pending')}
                    className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-200 ${
                      item.status === 'Pending' ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-orange-100'
                    }`}
                  >
                    Pending
                  </button>
                  <button
                    onClick={() => handleInputChange('todo', index, 'status', 'Completed')}
                    className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-200 ${
                      item.status === 'Completed' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-green-100'
                    }`}
                  >
                    Completed
                  </button>
                  <button
                    onClick={() => handleDeleteEntry('todo', index)}
                    className="p-2 bg-red-400 hover:bg-red-500 text-white rounded-full shadow-md transition duration-200 ease-in-out transform hover:scale-110"
                    title="Delete Entry"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                  </button>
                </div>
              ))}
              <button
                onClick={() => addEntry('todo', { task: '', status: 'Pending' })}
                className={`mt-2 bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded-lg shadow-md transition duration-200 ease-in-out transform hover:scale-105`}
              >
                Add To-Do
              </button>
            </CategorySection>
          )}

        {activeTab === 'visuals' && (
  <VisualsTab
    monthlySummary={monthlySummary}
    prevMonthlySummary={prevMonthlySummary}
    selectedDate={selectedDate}
    challengeData={series}        // ✅ series passed here
    milestones={milestones}       // optional new
    unlockedBadges={unlockedBadges} // optional new
  />
)}




      

          {activeTab === 'goals' && (
            <GoalsTab
              userId={userId}
              setMessage={setMessage}
              setMessageType={setMessageType}
            />
          )}

          {activeTab === 'schedule' && (
            // <ScheduleTab
            //   userId={userId}
            //   setMessage={setMessage}
            //   setMessageType={setMessageType}
            // />




              <ScheduleTab
              userId={userId}
              selectedDate={selectedDate}
              setMessage={setMessage}
              setMessageType={setMessageType}
            />
          )}

          {activeTab === 'more' && (
            <>
              <CategorySection
                title="Money Spent"
                icon={<svg className="w-6 h-6 mr-2 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>}
                category="moneySpent"
                entries={dailyEntry.moneySpent}
                onInputChange={handleInputChange}
                onAddEntry={() => addEntry('moneySpent', { item: '', amount: '', category: '' })}
                onDeleteEntry={handleDeleteEntry}
                fields={[
                  { name: 'item', placeholder: 'Item/Service', type: 'text' },
                  { name: 'amount', placeholder: 'Amount ($)', type: 'number' },
                  { name: 'category', placeholder: 'Category (e.g., Food)', type: 'text' }
                ]}
                color="yellow"
              />
              <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
                <h2 className="text-xl font-semibold text-gray-800 mb-3 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"></path></svg>
                  Daily Reflection
                </h2>
                <textarea
                  placeholder="What did you learn today? How was your mood? Any key insights?"
                  value={dailyEntry.reflection}
                  onChange={handleReflectionChange}
                  rows="4"
                  className="shadow-sm appearance-none border rounded-lg w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-gray-500 transition duration-200"
                ></textarea>
              </div>
            </>
          )}
        </div>

        {/* Removed Save Daily Entry Button */}
        {/* <button
          onClick={saveDailyEntry}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg shadow-xl transition duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:shadow-outline text-lg mt-4"
        >
          Save Daily Entry
        </button> */}

        {/* Daily Summary Display is now only in Home tab */}
        {/* Removed from here */}
      </div>

      <WaterLevel intake={dailyEntry.waterIntake} handleWaterChange={handleWaterChange} />

 <ChallengeModal
  open={challengeOpen}
  onClose={() => setChallengeOpen(false)}
  series={series}
  completedCount={completedCount}
  consecutiveMisses={consecutiveMisses}
  currentStreak={currentStreak}
  todayIndex={todayIndex}            
  milestones={milestones}
  unlockedBadges={unlockedBadges}
  markTodayDone={markTodayDone}
  restartChallenge={restartChallenge}
/>







<button
  onClick={() => setChallengeOpen(true)}
  className="fixed bottom-24 right-4 z-50 rounded-full px-4 py-3 bg-black text-white font-semibold shadow-xl hover:opacity-90 active:scale-95 flex items-center gap-2"
  title="Open 75-Day Hard Challenge"
>
  <Swords size={18} />
  75-Day
</button>

{/* <Toaster position="top-right" /> */}
    </div>
    
  );
};

export default App;
