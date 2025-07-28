// Function to calculate overall score for a given set of entries
export const calculateOverallScore = (entries) => {
  let score = 0;
  if (!entries) return 0;

  // Exercise: 1 point per 10 minutes (if duration > 0)
  score += entries.exercise?.reduce((sum, item) => sum + (Number(item.duration) > 0 ? Math.floor(Number(item.duration) / 10) : 0), 0) || 0;

  // Work: 5 points per entry
  score += entries.work?.length * 5 || 0;

  // To-Do: 2 points per completed task
  score += entries.todo?.filter(item => item.status === 'Completed').length * 2 || 0;

  // Food: 1 point per entry (can be refined for "healthy" later)
  score += entries.food?.length * 1 || 0;

  // Projects: 3 points per entry
  score += entries.projects?.length * 3 || 0;

  // Wealth: 0.5 points per completed task
  score += entries.wealth?.filter(item => item.status === 'Completed').length * 0.5 || 0;

  // Code Tasks: 4 points per completed task
  score += entries.codeTasks?.filter(item => item.status === 'Completed').length * 4 || 0;

  // Water Intake: 1 point per 500ml
  score += Math.floor((entries.waterIntake || 0) / 500);

  return score;
};
